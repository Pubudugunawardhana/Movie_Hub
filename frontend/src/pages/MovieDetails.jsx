import { useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Calendar, ChevronLeft, ChevronRight, Clock, Film, Globe, Lock, MessageSquare, Play, Star, Trash2, UserRound } from 'lucide-react';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import api, { getErrorMessage } from '../lib/api';
import { canWatch, cn, formatRuntime, onPosterError, posterOf, yearOf } from '../lib/utils';
import TrailerPlayer from '../components/TrailerPlayer';
import MovieCard from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';

function StarRating({ value, onChange, size = 'md' }) {
  const [hover, setHover] = useState(0);
  const interactive = Boolean(onChange);
  const cls = size === 'sm' ? 'h-4 w-4' : 'h-7 w-7';

  return (
    <div className="flex items-center gap-1" role={interactive ? 'radiogroup' : 'img'} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (hover || value);
        const icon = <Star className={cn(cls, 'transition', filled ? 'fill-yellow-400 text-yellow-400' : 'fill-white/10 text-white/20')} />;
        return interactive ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="transition hover:scale-110"
          >
            {icon}
          </button>
        ) : (
          <span key={star}>{icon}</span>
        );
      })}
    </div>
  );
}

function Reviews({ movieId }) {
  const { user } = useAuth();
  const location = useLocation();
  const { data: reviews = [], loading, setData } = useApi(`/reviews/movie/${movieId}`);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const alreadyReviewed = user && reviews.some((r) => r.user?._id === user._id);
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/reviews', { movie_id: movieId, rating, comment });
      setData((prev = []) => [data, ...prev]);
      setComment('');
      setRating(5);
      toast.success('Thanks for your review!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setData((prev = []) => prev.filter((r) => r._id !== id));
      toast.success('Review deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-xl font-bold">User Reviews <span className="text-gray-500">({reviews.length})</span></h3>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-300">
            <StarRating value={Math.round(average)} size="sm" /> {average.toFixed(1)} / 5
          </div>
        )}
      </div>

      {!user ? (
        <div className="card mb-8 flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
          <MessageSquare className="h-8 w-8 text-gray-500" />
          <p className="flex-1 text-gray-400">Sign in to rate this title and share your thoughts.</p>
          <Link to="/signin" state={{ from: location }} className="btn-secondary">Sign In</Link>
        </div>
      ) : alreadyReviewed ? (
        <p className="card mb-8 p-4 text-sm text-gray-400">You have already reviewed this title. Thanks for contributing!</p>
      ) : (
        <form onSubmit={submit} className="card mb-8 space-y-4 p-6">
          <h4 className="font-semibold">Write a review</h4>
          <StarRating value={rating} onChange={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            maxLength={1000}
            rows={3}
            placeholder="What did you think about it?"
            aria-label="Your review"
            className="input resize-none"
          />
          <button type="submit" disabled={submitting || !comment.trim()} className="btn-primary">
            {submitting ? 'Posting...' : 'Post Review'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />)}</div>
      ) : reviews.length === 0 ? (
        <p className="text-gray-500">No reviews yet. Be the first to share your thoughts!</p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r._id} className="card p-5">
              <div className="mb-3 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 font-bold">
                  {r.user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{r.user?.name || 'Former member'}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                    <StarRating value={r.rating} size="sm" />
                    {new Date(r.createdAt).toLocaleDateString()}
                  </div>
                </div>
                {(user?.isAdmin || (user && r.user?._id === user._id)) && (
                  <button type="button" onClick={() => remove(r._id)} aria-label="Delete review" className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-300">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Cast({ actors = [] }) {
  const rowRef = useRef(null);
  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * rowRef.current.clientWidth * 0.8, behavior: 'smooth' });

  if (!actors.length) return <p className="text-gray-500">No cast information available.</p>;

  return (
    <div className="group/cast relative">
      <div ref={rowRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {actors.map((actor) => (
          <div key={actor._id} className="w-28 shrink-0 text-center">
            <div className="mx-auto mb-2 h-28 w-28 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
              {actor.photo_url ? (
                <img src={actor.photo_url} alt={actor.name} loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-gray-600"><UserRound className="h-10 w-10" /></div>
              )}
            </div>
            <p className="line-clamp-2 text-sm font-medium">{actor.name}</p>
          </div>
        ))}
      </div>
      {actors.length > 5 && (
        <>
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll cast left" className="absolute -left-3 top-10 hidden h-9 w-9 place-items-center rounded-full bg-black/80 opacity-0 transition group-hover/cast:opacity-100 md:grid"><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll cast right" className="absolute -right-3 top-10 hidden h-9 w-9 place-items-center rounded-full bg-black/80 opacity-0 transition group-hover/cast:opacity-100 md:grid"><ChevronRight className="h-5 w-5" /></button>
        </>
      )}
    </div>
  );
}

export default function MovieDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tab, setTab] = useState('cast');
  const { data: movie, loading, error } = useApi(`/movies/${id}`);
  const categoryId = movie?.category?._id;
  const { data: related = [] } = useApi(categoryId ? `/movies/category/${categoryId}` : null);

  if (loading) return <PageLoader />;
  if (error || !movie) {
    return (
      <div className="mx-auto max-w-3xl px-6 pt-32">
        <EmptyState icon={Film} title="Title not found" description={error} action={<Link to="/movies" className="btn-primary">Browse movies</Link>} />
      </div>
    );
  }

  const moreLikeThis = related.filter((m) => m.movie_id !== movie.movie_id).slice(0, 6);
  const locked = !canWatch(movie, user);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img src={posterOf(movie)} onError={onPosterError} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/80 to-dark/40" />

        <div className="relative mx-auto flex max-w-[1400px] flex-col gap-10 px-6 pb-14 pt-28 md:flex-row md:px-12">
          <img src={posterOf(movie)} onError={onPosterError} alt={movie.title} className="mx-auto aspect-[2/3] w-60 shrink-0 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15 md:mx-0 md:w-72" />

          <div className="flex flex-1 flex-col justify-center">
            <div className="mb-3 flex flex-wrap gap-2">
              {movie.category?.name && <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-red-300">{movie.category.name}</span>}
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize">{movie.type}</span>
              {movie.is_sample && <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">Free to watch</span>}
            </div>
            <h1 className="text-4xl font-black tracking-tight md:text-6xl">{movie.title}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-300">
              {movie.ibm_rating > 0 && <span className="flex items-center gap-1 font-semibold text-yellow-400"><Star className="h-4 w-4 fill-current" /> {Number(movie.ibm_rating).toFixed(1)} / 10</span>}
              {yearOf(movie.release_date) && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {yearOf(movie.release_date)}</span>}
              {movie.runtime_minutes > 0 && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {formatRuntime(movie.runtime_minutes)}</span>}
              {movie.language && <span className="flex items-center gap-1.5"><Globe className="h-4 w-4" /> {movie.language}</span>}
            </div>

            <p className="mt-6 max-w-3xl leading-relaxed text-gray-300 md:text-lg">{movie.summary || 'No synopsis available for this title yet.'}</p>
            {movie.director && <p className="mt-4 text-gray-400"><span className="font-semibold text-white">Director:</span> {movie.director}</p>}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/watch/${movie.movie_id}`} className="btn-primary px-7 py-3 text-lg">
                {locked ? <Lock className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
                {locked ? 'Subscribe to Watch' : 'Watch Now'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 md:px-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {movie.trailer_url && (
            <section className="mb-12">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><Play className="h-5 w-5 fill-primary text-primary" /> Official Trailer</h2>
              <TrailerPlayer url={movie.trailer_url} title={movie.title} />
            </section>
          )}

          <div role="tablist" className="mb-6 flex gap-6 border-b border-white/10">
            {[['cast', `Cast (${movie.actors?.length || 0})`], ['reviews', 'Reviews']].map(([key, label]) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn('-mb-px border-b-2 pb-3 font-semibold transition', tab === key ? 'border-primary text-white' : 'border-transparent text-gray-500 hover:text-gray-300')}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="tabpanel">{tab === 'cast' ? <Cast actors={movie.actors} /> : <Reviews key={movie.movie_id} movieId={String(movie.movie_id)} />}</div>
        </div>

        <aside>
          <h2 className="mb-4 text-xl font-bold">More like this</h2>
          {moreLikeThis.length === 0 ? (
            <p className="text-sm text-gray-500">No related titles yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2">
              {moreLikeThis.map((m) => <MovieCard key={m._id} movie={m} />)}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
