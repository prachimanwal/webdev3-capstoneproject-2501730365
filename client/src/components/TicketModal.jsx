import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, Printer, X, CheckCircle2, Clock } from 'lucide-react';
import { formatEventDate, formatINR } from '../utils/formatters.js';

export default function TicketModal({ booking, onClose }) {
  if (!booking) return null;

  const event = booking.event || {};
  const qrPayload = JSON.stringify({
    bookingCode: booking.bookingCode,
    event: event.title,
    seats: booking.seats?.map((s) => s.seatId),
    status: booking.status,
  });

  const statusColors =
    booking.status === 'checked-in'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : booking.status === 'cancelled'
      ? 'bg-slate-200 text-slate-600 border-slate-300'
      : 'bg-rose-100 text-rose-800 border-rose-200';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="printable-ticket"
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 relative"
      >
        {/* Top Banner */}
        <div className="bg-slate-950 text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="no-print absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
            aria-label="Close ticket modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-between gap-3 pr-8">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-400">
              StagePass Digital E-Ticket
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${statusColors}`}
            >
              {booking.status}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-extrabold leading-snug">{event.title}</h3>
          <p className="mt-1 text-xs text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            {event.venue}, {event.city}
          </p>
        </div>

        {/* Perforation Divider */}
        <div className="relative h-6 bg-white flex items-center">
          <div className="w-5 h-5 rounded-full bg-slate-950/75 -ml-2.5" />
          <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
          <div className="w-5 h-5 rounded-full bg-slate-950/75 -mr-2.5" />
        </div>

        {/* Ticket Body */}
        <div className="px-6 pb-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Date
              </p>
              <p className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-rose-500" />
                {formatEventDate(event.eventDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Showtime
              </p>
              <p className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-rose-500" />
                {event.startTime} ({event.duration || '2h 30m'})
              </p>
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-2">
              Assigned Seats ({booking.seats?.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {booking.seats?.map((s) => (
                <span
                  key={s.seatId}
                  className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {s.seatId} &bull; {s.tier}
                </span>
              ))}
            </div>
          </div>

          {/* QR Verification Block */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Booking Code
              </p>
              <p className="text-lg font-mono font-extrabold text-slate-900 tracking-wider">
                {booking.bookingCode}
              </p>
              <p className="text-xs text-slate-500">
                Paid via <span className="font-semibold">{booking.paymentMethod}</span> &bull;{' '}
                <span className="font-bold text-slate-800">{formatINR(booking.totalAmount)}</span>
              </p>
              {booking.status === 'checked-in' && (
                <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified at venue gate
                </p>
              )}
            </div>
            <div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0">
              <QRCodeSVG value={qrPayload} size={88} level="M" />
            </div>
          </div>

          <div className="no-print flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
