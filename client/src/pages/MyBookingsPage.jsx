import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, QrCode, Ticket, XCircle, Compass } from 'lucide-react';
import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import TicketModal from '../components/TicketModal.jsx';
import { formatEventDate, formatINR } from '../utils/formatters.js';

const TABS = [
  { key: 'all', label: 'All Tickets' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'checked-in', label: 'Checked-In' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const { data } = await api.get('/bookings/my', { params });
      setBookings(data.bookings || []);
    } catch {
      showToast('Failed to load your bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeTab, showToast]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (booking) => {
    if (
      !window.confirm(
        `Cancel booking ${booking.bookingCode} (${booking.seats
          .map((s) => s.seatId)
          .join(', ')}) and release seats?`
      )
    ) {
      return;
    }

    setCancellingId(booking._id);
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/cancel`);
      showToast(data.message, 'info');
      await fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel booking', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Tickets</h1>
          <p className="text-sm text-slate-500">
            Access your QR e-tickets, check seat details, or manage cancellations.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
        >
          <Compass className="w-4 h-4" />
          Browse Events
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-colors ${
              activeTab === tab.key
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 bg-white rounded-2xl border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">No tickets found</h2>
          <p className="text-sm text-slate-500">
            Book your next concert, IMAX screening, or tech summit on StagePass.
          </p>
          <Link
            to="/"
            className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500"
          >
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const ev = booking.event || {};
            const badgeStyle =
              booking.status === 'checked-in'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                : booking.status === 'cancelled'
                ? 'bg-slate-100 text-slate-500 border-slate-200'
                : 'bg-rose-100 text-rose-800 border-rose-200';

            return (
              <div
                key={booking._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1">
                  <img
                    src={ev.posterUrl || '/posters/poster-concert.svg'}
                    alt={ev.title}
                    onError={(e) => {
                      e.currentTarget.src = '/posters/poster-concert.svg';
                    }}
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-slate-200 hidden sm:block"
                  />

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-900 text-white">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                      >
                        {booking.status}
                      </span>
                      {booking.promoCode && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Promo: {booking.promoCode}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/events/${ev._id}`}
                      className="text-lg font-bold text-slate-900 hover:text-rose-600 transition-colors block"
                    >
                      {ev.title || 'Event'}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-rose-500" />
                        {formatEventDate(ev.eventDate)} &bull; {ev.startTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {ev.venue}, {ev.city}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {booking.seats?.map((s) => (
                        <span
                          key={s.seatId}
                          className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                        >
                          {s.seatId} ({s.tier})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div className="md:text-right">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Total Paid
                    </p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {formatINR(booking.totalAmount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      View E-Ticket
                    </button>

                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancel(booking)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {cancellingId === booking._id ? '...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TicketModal booking={selectedTicket} onClose={() => setSelectedTicket(null)} />
    </div>
  );
}
