import { Link } from 'react-router-dom';
import { Calendar, MapPin, Heart, Star, Ticket } from 'lucide-react';
import { formatINR, formatShortDate } from '../utils/formatters.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function EventCard({ event }) {
  const { isEventSaved, toggleSavedEvent } = useAuth();
  const saved = isEventSaved(event._id);
  const soldOut = event.availableSeats <= 0;
  const lowSeats = event.availableSeats > 0 && event.availableSeats <= 12;

  const handleSaveClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleSavedEvent(event._id);
  };

  return (
    <Link
      to={`/events/${event._id}`}
      className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
        <img
          src={event.posterUrl || '/posters/poster-concert.svg'}
          alt={event.title}
          onError={(e) => {
            e.currentTarget.src = '/posters/poster-concert.svg';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/20" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-950/80 text-white backdrop-blur-sm border border-white/10">
            {event.category}
          </span>
          {event.featured && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
              Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          aria-label={saved ? 'Remove from saved events' : 'Save event'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
            saved
              ? 'bg-rose-600 text-white'
              : 'bg-slate-950/70 text-slate-200 hover:bg-rose-600 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
          <span className="inline-flex items-center gap-1 font-medium bg-slate-950/70 px-2.5 py-1 rounded-full backdrop-blur-sm">
            <Calendar className="w-3.5 h-3.5 text-rose-400" />
            {formatShortDate(event.eventDate)} &bull; {event.startTime}
          </span>
          {event.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold bg-slate-950/70 px-2 py-1 rounded-full backdrop-blur-sm">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              {event.averageRating?.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-2">
            {event.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 flex items-center gap-1.5 line-clamp-1">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            {event.venue}, {event.city}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
              Starts from
            </p>
            <p className="text-lg font-extrabold text-slate-900">
              {formatINR(event.seatPricing?.silver)}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
              soldOut
                ? 'bg-slate-100 text-slate-500'
                : lowSeats
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            {soldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
          </span>
        </div>
      </div>
    </Link>
  );
}
