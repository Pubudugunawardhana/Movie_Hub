const POSTER_FALLBACK =
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=500';

export const posterOf = (movie) => movie?.poster_url || POSTER_FALLBACK;

// Swap a broken image for the fallback exactly once
export const onPosterError = (e) => {
  if (e.currentTarget.src !== POSTER_FALLBACK) e.currentTarget.src = POSTER_FALLBACK;
};

export const yearOf = (date) => (date ? new Date(date).getFullYear() : null);

export const formatRuntime = (minutes) => {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
};

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount) || 0);

export const getYouTubeId = (url) => {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const [, first, second] = u.pathname.split('/');
      if (['embed', 'shorts', 'live', 'v'].includes(first)) return second || null;
      return u.searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
};

export const getYouTubeEmbedUrl = (url, { autoplay = false } = {}) => {
  const id = getYouTubeId(url);
  if (!id) return null;
  const params = new URLSearchParams({ rel: '0', modestbranding: '1', ...(autoplay && { autoplay: '1' }) });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
};

export const canWatch = (movie, user) => Boolean(movie?.is_sample || user?.subscribed || user?.isAdmin);

export const cn = (...classes) => classes.filter(Boolean).join(' ');
