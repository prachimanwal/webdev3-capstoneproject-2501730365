import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Heart,
  Globe,
  Tag,
  Ticket,
  CheckCircle2,
  ArrowLeft,
  Star,
  CreditCard,
} from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SeatMap from '../components/SeatMap.jsx';
import ReviewSection from '../components/ReviewSection.jsx';
import TicketModal from '../components/TicketModal.jsx';
import { formatEventDate, formatINR } from '../utils/formatters.js';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isEventSaved, toggleSavedEvent } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSeatMap, setSelectedSeatMap] = useState([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const fetchEventDetails = useCallback(async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      setReviews(data.reviews || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load event', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    fetchEventDetails();
  }, [fetchEventDetails]);

  const handleToggleSeat = (seatId, tier, price) => {
    setAppliedPromo(null);
    setSelectedSeatMap((prev) => {
      const exists = prev.some((s) => s.seatId === seatId);
      if (exists) {
        return prev.filter((s) => s.seatId !== seatId);
      }
      if (prev.length >= 8) {
        showToast('Maximum 8 seats allowed per booking', 'error');
        return prev;
      }
      return [...prev, { seatId, tier, price }];
    });
  };

  const subtotal = selectedSeatMap.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = Math.round(subtotal * 0.05);
  const discountAmount = appliedPromo?.discountAmount || 0;
  const totalAmount = Math.max(0, subtotal + convenienceFee - discountAmount);

  const handleApplyPromo = async () => {
    if (!user) {
      showToast('Please sign in first to apply promo codes', 'info');
      navigate('/login');
      return;
    }
    if (!promoInput.trim()) {
      setAppliedPromo(null);
      return;
    }
    if (subtotal === 0) {
      showToast('Select at least one seat before applying a promo code', 'info');
      return;
    }
    setPromoLoading(true);
    try {
      const { data } = await api.post('/bookings/validate-promo', {
        code: promoInput.trim(),
        subtotal,
      });
      setAppliedPromo(data);
      showToast(data.message, 'success');
    } catch (err) {
      setAppliedPromo(null);
      showToast(err.response?.data?.message || 'Invalid promo code', 'error');
    } finally {
      setPromoLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      showToast('Please sign in to complete your ticket booking', 'info');
      navigate('/login');
      return;
    }
    if (selectedSeatMap.length === 0) {
      showToast('Select at least 1 seat from the seat map', 'error');
      return;
    }

    setBookingLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        eventId: event._id,
        seatIds: selectedSeatMap.map((s) => s.seatId),
        promoCode: appliedPromo?.code || '',
        paymentMethod,
      });

      showToast('Tickets booked! Here is your digital QR e-ticket.', 'success');
      setConfirmedBooking(data.booking);
      setSelectedSeatMap([]);
      setAppliedPromo(null);
      setPromoInput('');
      await fetchEventDetails();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Could not complete booking. Please try again.',
        'error'
      );
      await fetchEventDetails();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-rose-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!event) return null;

  const saved = isEventSaved(event._id);
  const bookingClosed = event.status !== 'published' || event.availableSeats <= 0;

  return (
    <div>
      {/* Dark Event Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all events
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-2xl aspect-[16/10] bg-slate-900">
                <img
                  src={event.posterUrl}
                  alt={event.title}
                  onError={(e) => {
                    e.currentTarget.src = '/posters/poster-concert.svg';
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-600 text-white">
                  {event.category}
                </span>
                {event.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {event.averageRating?.toFixed(1)} ({event.reviewCount})
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                  {event.availableSeats} / {event.totalSeats} seats available
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {event.title}
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {event.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-slate-200">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formatEventDate(event.eventDate)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    {event.startTime} &bull; {event.duration}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    {event.venue}, {event.city}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{event.language}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
                <div className="flex flex-wrap gap-2">
                  {event.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400"
                    >
                      <Tag className="w-3 h-3 text-rose-400" />
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => toggleSavedEvent(event._id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    saved
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-rose-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  {saved ? 'Saved in Wishlist' : 'Save Event'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Interactive Seat Map + Checkout Summary */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <SeatMap
              rows={event.rows}
              cols={event.cols}
              seatPricing={event.seatPricing}
              bookedSeats={event.bookedSeats}
              selectedSeats={selectedSeatMap.map((s) => s.seatId)}
              onToggleSeat={handleToggleSeat}
              disabled={bookingClosed}
            />
          </div>

          {/* Sticky Checkout Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-rose-600" />
                Booking Summary
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {selectedSeatMap.length} / 8 seats
              </span>
            </div>

            {selectedSeatMap.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                Tap seats on the interactive map to preview your price breakdown.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {selectedSeatMap.map((s) => (
                    <span
                      key={s.seatId}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
                    >
                      {s.seatId} ({s.tier}) &bull; {formatINR(s.price)}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Tickets Subtotal</span>
                    <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Convenience Fee (5%)</span>
                    <span className="font-semibold text-slate-900">
                      {formatINR(convenienceFee)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Promo ({appliedPromo?.code})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-slate-900">
                    <span>Total Payable</span>
                    <span>{formatINR(totalAmount)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Promo Code Box */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="WELCOME10 / STAGE20"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={promoLoading}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                >
                  {promoLoading ? '...' : 'Apply'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Try <span className="font-semibold text-slate-600">WELCOME10</span>,{' '}
                <span className="font-semibold text-slate-600">STAGE20</span>, or{' '}
                <span className="font-semibold text-slate-600">STUDENT150</span>
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['UPI', 'Card', 'NetBanking'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-colors ${
                      paymentMethod === method
                        ? 'bg-rose-50 border-rose-500 text-rose-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={bookingClosed || bookingLoading || selectedSeatMap.length === 0}
              className="w-full py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <CreditCard className="w-4 h-4" />
              {bookingClosed
                ? 'Booking Closed'
                : bookingLoading
                ? 'Locking Seats...'
                : selectedSeatMap.length > 0
                ? `Confirm & Pay ${formatINR(totalAmount)}`
                : 'Select Seats to Continue'}
            </button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Atomic seat locking prevents double-booking
            </p>
          </aside>
        </div>

        {/* Reviews Section */}
        <ReviewSection
          eventId={event._id}
          reviews={reviews}
          averageRating={event.averageRating}
          reviewCount={event.reviewCount}
          onReviewsChange={fetchEventDetails}
        />
      </div>

      {/* Instant E-Ticket Modal on Booking Success */}
      <TicketModal
        booking={confirmedBooking}
        onClose={() => setConfirmedBooking(null)}
      />
    </div>
  );
}
