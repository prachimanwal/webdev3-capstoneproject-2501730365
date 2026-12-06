import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Film,
  Music,
  Mic2,
  Cpu,
  Theater,
  Trophy,
  Calendar,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import api from '../api/axios.js';
import EventCard from '../components/EventCard.jsx';
import { EVENT_CATEGORIES, formatEventDate, formatINR } from '../utils/formatters.js';

const CATEGORY_ICONS = {
  All: Sparkles,
  Movies: Film,
  Concerts: Music,
  Comedy: Mic2,
  'Tech & Workshops': Cpu,
  Theatre: Theater,
  Sports: Trophy,
};

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [featuredEvent, setFeaturedEvent] = useState(null);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('date_asc');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, limit: 24 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (category !== 'All') params.category = category;
      if (city !== 'All') params.city = city;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await api.get('/events', { params });
      setEvents(data.events || []);
      if (data.cities?.length) setCities(data.cities);

      if (!featuredEvent && data.events?.length) {
        const hero = data.events.find((e) => e.featured) || data.events[0];
        setFeaturedEvent(hero);
      }
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, city, maxPrice, sort, featuredEvent]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const hasActiveFilters =
    debouncedSearch.trim() !== '' ||
    category !== 'All' ||
    city !== 'All' ||
    maxPrice !== '' ||
    sort !== 'date_asc';

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setCity('All');
    setMaxPrice('');
    setSort('date_asc');
  };

  return (
    <div>
      {/* Dark Spotlight Hero */}
      <section className="bg-slate-950 text-white border-b border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(225,29,72,0.22),_transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Live Shows &bull; IMAX &bull; Tech Summits
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Book unforgettable live{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">
                  experiences
                </span>{' '}
                with interactive seat selection.
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
                Discover concerts, 70mm cinema revivals, comedy specials, and workshops across
                India. Pick your exact seats, apply student promos, and get instant QR e-tickets.
              </p>

              {/* Hero Search Input */}
              <div className="relative max-w-xl">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events, artists, venues, or cities..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 shadow-xl"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Promo Codes:</span>
                <code className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                  WELCOME10
                </code>
                <code className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                  STAGE20
                </code>
                <code className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                  STUDENT150
                </code>
              </div>
            </div>

            {/* Featured Spotlight Card */}
            {featuredEvent && (
              <div className="lg:col-span-5">
                <Link
                  to={`/events/${featuredEvent._id}`}
                  className="block group rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl hover:border-rose-500/50 transition-all"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={featuredEvent.posterUrl}
                      alt={featuredEvent.title}
                      onError={(e) => {
                        e.currentTarget.src = '/posters/poster-concert.svg';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                      Spotlight Event
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{featuredEvent.category}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-rose-400" />
                        {formatEventDate(featuredEvent.eventDate)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-rose-400 transition-colors">
                      {featuredEvent.title}
                    </h3>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-bold text-amber-400">
                        From {formatINR(featuredEvent.seatPricing?.silver)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 group-hover:translate-x-1 transition-transform">
                        Pick Seats <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Discovery Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {['All', ...EVENT_CATEGORIES].map((cat) => {
            const Icon = CATEGORY_ICONS[cat] || Sparkles;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat}
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <SlidersHorizontal className="w-4 h-4 text-rose-500" />
              Filters
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Filter by budget"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="">Any Budget</option>
              <option value="500">Under ₹500</option>
              <option value="800">Under ₹800</option>
              <option value="1200">Under ₹1,200</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort events"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="date_asc">Soonest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Filling Fast</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 font-medium">
              {events.length} {events.length === 1 ? 'event' : 'events'} found
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Event Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                  <div className="h-8 bg-slate-100 rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <p className="text-lg font-bold text-slate-800">No matching events found</p>
            <p className="text-sm text-slate-500">
              Try clearing your filters or searching another city or category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500"
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
