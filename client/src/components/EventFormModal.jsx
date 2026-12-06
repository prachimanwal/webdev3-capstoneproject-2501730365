import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EVENT_CATEGORIES, POSTER_PRESETS } from '../utils/formatters.js';

const initialForm = {
  title: '',
  description: '',
  category: 'Concerts',
  city: 'Delhi NCR',
  venue: '',
  address: '',
  eventDate: '',
  startTime: '19:30',
  duration: '2h 30m',
  language: 'English / Hindi',
  posterUrl: '/posters/poster-concert.svg',
  rows: 8,
  cols: 10,
  vipPrice: 1999,
  goldPrice: 1299,
  silverPrice: 699,
  status: 'published',
  featured: false,
  tags: '',
};

export default function EventFormModal({ isOpen, initialEvent, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialEvent) {
      const dateStr = initialEvent.eventDate
        ? new Date(initialEvent.eventDate).toISOString().split('T')[0]
        : '';
      setForm({
        title: initialEvent.title || '',
        description: initialEvent.description || '',
        category: initialEvent.category || 'Concerts',
        city: initialEvent.city || '',
        venue: initialEvent.venue || '',
        address: initialEvent.address || '',
        eventDate: dateStr,
        startTime: initialEvent.startTime || '19:30',
        duration: initialEvent.duration || '2h 30m',
        language: initialEvent.language || 'English / Hindi',
        posterUrl: initialEvent.posterUrl || '/posters/poster-concert.svg',
        rows: initialEvent.rows || 8,
        cols: initialEvent.cols || 10,
        vipPrice: initialEvent.seatPricing?.vip ?? 1999,
        goldPrice: initialEvent.seatPricing?.gold ?? 1299,
        silverPrice: initialEvent.seatPricing?.silver ?? 699,
        status: initialEvent.status || 'published',
        featured: Boolean(initialEvent.featured),
        tags: Array.isArray(initialEvent.tags) ? initialEvent.tags.join(', ') : '',
      });
    } else {
      setForm(initialForm);
    }
    setError('');
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!form.city.trim() || !form.venue.trim() || !form.eventDate) {
      setError('City, venue, and event date are required.');
      return;
    }

    setError('');
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      city: form.city.trim(),
      venue: form.venue.trim(),
      address: form.address.trim(),
      eventDate: form.eventDate,
      startTime: form.startTime.trim(),
      duration: form.duration.trim(),
      language: form.language.trim(),
      posterUrl: form.posterUrl.trim(),
      rows: Number(form.rows),
      cols: Number(form.cols),
      seatPricing: {
        vip: Number(form.vipPrice),
        gold: Number(form.goldPrice),
        silver: Number(form.silverPrice),
      },
      status: form.status,
      featured: form.featured,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
  };

  const totalSeatsPreview = Number(form.rows) * Number(form.cols);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              {initialEvent ? 'Edit Event Listing' : 'Publish New Event'}
            </h3>
            <p className="text-xs text-slate-400">
              Configure venue capacity, tiered seat pricing, and event schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g., Sunburn Arena Night 2027"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                placeholder="e.g., Delhi NCR"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Venue Name *
              </label>
              <input
                type="text"
                name="venue"
                value={form.venue}
                onChange={handleChange}
                required
                placeholder="e.g., Siri Fort Auditorium"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Street Address
              </label>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Optional street/landmark"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Event Date *
              </label>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Start Time *
                </label>
                <input
                  type="text"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                  placeholder="19:30"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Duration
                </label>
                <input
                  type="text"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="2h 30m"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Description *
              </label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                required
                placeholder="Describe highlights, lineup, and audience experience..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Poster Artwork Preset
              </label>
              <select
                value={form.posterUrl}
                onChange={(e) => setForm((p) => ({ ...p, posterUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {POSTER_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Custom Poster URL
              </label>
              <input
                type="text"
                name="posterUrl"
                value={form.posterUrl}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Seat Layout & Tier Pricing */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800">
                Seat Map &amp; Tiered Pricing (INR)
              </h4>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
                {totalSeatsPreview} Total Seats
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Rows (4–10)
                </label>
                <input
                  type="number"
                  name="rows"
                  min={4}
                  max={10}
                  value={form.rows}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Cols (6–12)
                </label>
                <input
                  type="number"
                  name="cols"
                  min={6}
                  max={12}
                  value={form.cols}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-amber-700 mb-1">
                  VIP (₹)
                </label>
                <input
                  type="number"
                  name="vipPrice"
                  min={0}
                  value={form.vipPrice}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-rose-700 mb-1">
                  Gold (₹)
                </label>
                <input
                  type="number"
                  name="goldPrice"
                  min={0}
                  value={form.goldPrice}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Silver (₹)
                </label>
                <input
                  type="number"
                  name="silverPrice"
                  min={0}
                  value={form.silverPrice}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="Live, Dolby, Weekend"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 pt-5 text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleChange}
                className="w-4 h-4 rounded accent-rose-600"
              />
              Spotlight on Hero
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-rose-600/20"
            >
              {submitting
                ? 'Saving...'
                : initialEvent
                ? 'Save Changes'
                : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
