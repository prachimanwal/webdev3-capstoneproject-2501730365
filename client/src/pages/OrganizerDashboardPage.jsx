import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Ticket,
  ScanLine,
  BarChart3,
  X,
} from 'lucide-react';
import api from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import EventFormModal from '../components/EventFormModal.jsx';
import { formatINR, formatShortDate } from '../utils/formatters.js';

export default function OrganizerDashboardPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [checkInCode, setCheckInCode] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);

  const [attendeeModal, setAttendeeModal] = useState(null);
  const [attendeeLoading, setAttendeeLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsRes, analyticsRes] = await Promise.all([
        api.get('/events/organizer/mine'),
        api.get('/bookings/organizer/analytics'),
      ]);
      setEvents(eventsRes.data.events || []);
      setAnalytics(analyticsRes.data.analytics || null);
    } catch {
      showToast('Failed to load organizer dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveEvent = async (payload) => {
    setSubmitting(true);
    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, payload);
        showToast('Event updated successfully', 'success');
      } else {
        await api.post('/events', payload);
        showToast('New event published!', 'success');
      }
      setFormModalOpen(false);
      setEditingEvent(null);
      await loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save event', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}" and all its associated bookings?`)) {
      return;
    }
    try {
      await api.delete(`/events/${ev._id}`);
      showToast('Event deleted', 'info');
      await loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete event', 'error');
    }
  };

  const handleVerifyCheckIn = async (codeOverride) => {
    const code = (codeOverride ?? checkInCode).trim().toUpperCase();
    if (!code) {
      showToast('Enter a booking code such as STP-PR2501', 'info');
      return;
    }
    setCheckingIn(true);
    try {
      const { data } = await api.post('/bookings/verify-checkin', { bookingCode: code });
      showToast(data.message, 'success');
      if (!codeOverride) setCheckInCode('');
      await loadDashboard();
      if (attendeeModal?.event?._id) {
        await openAttendeeRoster(attendeeModal.event._id);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Check-in verification failed', 'error');
    } finally {
      setCheckingIn(false);
    }
  };

  const openAttendeeRoster = async (eventId) => {
    setAttendeeLoading(true);
    try {
      const { data } = await api.get(`/bookings/event/${eventId}/attendees`);
      setAttendeeModal(data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load attendees', 'error');
    } finally {
      setAttendeeLoading(false);
    }
  };

  const maxCategoryRevenue = Math.max(
    1,
    ...(analytics?.categoryBreakdown?.map((c) => c.revenue) || [1])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-rose-600">
            Organizer Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Event Operations &amp; Gate Analytics
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setFormModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-lg shadow-rose-600/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Event
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            Total Events
            <Calendar className="w-4 h-4 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {analytics?.totalEvents ?? events.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics?.activeEvents ?? 0} currently published
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            Tickets Sold
            <Ticket className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {analytics?.totalTicketsSold ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across all active bookings</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            Gross Revenue
            <IndianRupee className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {formatINR(analytics?.totalRevenue ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Includes fees &amp; promo adjustments</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            Checked-In Seats
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {analytics?.checkedInSeats ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">Verified at venue entry gates</p>
        </div>
      </div>

      {/* Gate Check-In Verifier + Category Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-950 text-white rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Live Gate Check-In Verifier</h2>
              <p className="text-xs text-slate-400">
                Enter an attendee’s booking code (e.g., <code className="text-amber-300">STP-PR2501</code>) to verify entry.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyCheckIn();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={checkInCode}
              onChange={(e) => setCheckInCode(e.target.value.toUpperCase())}
              placeholder="Enter Booking Code (STP-XXXXXX)"
              className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <button
              type="submit"
              disabled={checkingIn}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-bold transition-colors"
            >
              {checkingIn ? 'Verifying...' : 'Verify & Check In'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-rose-600" />
              Revenue by Category
            </h2>
          </div>
          {!analytics?.categoryBreakdown?.length ? (
            <p className="text-sm text-slate-500 py-4">No revenue data yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.categoryBreakdown.map((item) => {
                const pct = Math.round((item.revenue / maxCategoryRevenue) * 100);
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{item.category}</span>
                      <span className="text-slate-900">{formatINR(item.revenue)}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Managed Events Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Your Managed Events</h2>
          <span className="text-xs font-semibold text-slate-500">
            {events.length} total listings
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-base font-bold text-slate-800">No events published yet</p>
            <p className="text-sm text-slate-500">
              Click “Create New Event” above to launch your first show.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6 font-bold">Event</th>
                  <th className="py-3.5 px-4 font-bold">Schedule &amp; City</th>
                  <th className="py-3.5 px-4 font-bold">Occupancy</th>
                  <th className="py-3.5 px-4 font-bold">Revenue</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-6 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-900">{ev.title}</p>
                      <p className="text-xs text-slate-500">
                        {ev.category} &bull; {ev.venue}
                      </p>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        {formatShortDate(ev.eventDate)} &bull; {ev.startTime}
                      </p>
                      <p>{ev.city}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-32 space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>
                            {ev.totalSeats - ev.availableSeats}/{ev.totalSeats}
                          </span>
                          <span className="text-slate-500">
                            {ev.stats?.occupancyPct ?? 0}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-rose-600 rounded-full"
                            style={{ width: `${ev.stats?.occupancyPct ?? 0}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-900">
                      {formatINR(ev.stats?.revenue ?? 0)}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                          ev.status === 'published'
                            ? 'bg-emerald-100 text-emerald-700'
                            : ev.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openAttendeeRoster(ev._id)}
                          title="View Attendees"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                        >
                          <Users className="w-3.5 h-3.5" />
                          Attendees
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(ev);
                            setFormModalOpen(true);
                          }}
                          title="Edit Event"
                          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev)}
                          title="Delete Event"
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Event Modal */}
      <EventFormModal
        isOpen={formModalOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setFormModalOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSaveEvent}
        submitting={submitting}
      />

      {/* Attendee Roster Modal */}
      {attendeeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[85vh] flex flex-col">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">
                  Attendee Roster — {attendeeModal.event?.title}
                </h3>
                <p className="text-xs text-slate-400">
                  Tickets Sold: {attendeeModal.summary?.ticketsSold} &bull; Revenue:{' '}
                  {formatINR(attendeeModal.summary?.revenue)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAttendeeModal(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {attendeeLoading ? (
                <p className="text-sm text-slate-500 text-center py-8">Loading roster...</p>
              ) : attendeeModal.bookings?.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  No bookings recorded for this event yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {attendeeModal.bookings.map((b) => (
                    <div
                      key={b._id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                            {b.bookingCode}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {b.user?.name}
                          </span>
                          <span
                            className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              b.status === 'checked-in'
                                ? 'bg-emerald-100 text-emerald-700'
                                : b.status === 'cancelled'
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {b.user?.email} &bull; Seats:{' '}
                          <span className="font-semibold text-slate-700">
                            {b.seats.map((s) => s.seatId).join(', ')}
                          </span>{' '}
                          &bull; Paid: {formatINR(b.totalAmount)}
                        </p>
                      </div>

                      {b.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleVerifyCheckIn(b.bookingCode)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                        >
                          Check In
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
