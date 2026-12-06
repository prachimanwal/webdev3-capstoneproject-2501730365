export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function formatEventDate(dateInput) {
  if (!dateInput) return 'TBA';
  const d = new Date(dateInput);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(dateInput) {
  if (!dateInput) return 'TBA';
  const d = new Date(dateInput);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const EVENT_CATEGORIES = [
  'Movies',
  'Concerts',
  'Comedy',
  'Tech & Workshops',
  'Theatre',
  'Sports',
];

export const POSTER_PRESETS = [
  { label: 'Live Concert', url: '/posters/poster-concert.svg' },
  { label: 'IMAX Premiere', url: '/posters/poster-movie.svg' },
  { label: 'Comedy Special', url: '/posters/poster-comedy.svg' },
  { label: 'Tech & AI Summit', url: '/posters/poster-tech.svg' },
  { label: 'Theatre Musical', url: '/posters/poster-theatre.svg' },
  { label: 'Stadium Sports', url: '/posters/poster-sports.svg' },
  { label: 'Indie Acoustic', url: '/posters/poster-indie.svg' },
  { label: 'Film Festival', url: '/posters/poster-cinema.svg' },
];
