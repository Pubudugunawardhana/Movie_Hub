import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Crown, Film, Lock } from 'lucide-react';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import TrailerPlayer from '../components/TrailerPlayer';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Spinner';
import { canWatch, onPosterError, posterOf } from '../lib/utils';

function Paywall({ movie, user }) {
  const location = useLocation();
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl ring-1 ring-white/10">
      <img src={posterOf(movie)} onError={onPosterError} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover blur-xl brightness-50" />
      <div className="absolute inset-0 grid place-items-center bg-black/40 p-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary/20 text-primary">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold md:text-3xl">{user ? 'Subscribe to keep watching' : 'Sign in to watch'}</h2>
          <p className="mt-2 text-gray-300">
            {user ? 'Choose a plan to unlock every movie and series on MovieHub.' : 'Create a free account or sign in, then pick a plan to start streaming.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {user ? (
              <Link to="/subscription" className="btn-primary px-6 py-3"><Crown className="h-5 w-5" /> View Plans</Link>
            ) : (
              <>
                <Link to="/signin" state={{ from: location }} className="btn-primary px-6 py-3">Sign In</Link>
                <Link to="/signup" className="btn-secondary px-6 py-3">Create Account</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: movie, loading, error } = useApi(`/movies/${id}`);

  if (loading) return <PageLoader />;
  if (error || !movie) {
    return (
      <div className="mx-auto max-w-3xl px-6 pt-32">
        <EmptyState icon={Film} title="Title not found" description={error} action={<Link to="/movies" className="btn-primary">Browse movies</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pt-24 md:px-12">
      <button type="button" onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-400 transition hover:text-white">
        <ArrowLeft className="h-5 w-5" /> Back
      </button>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight md:text-4xl">{movie.title}</h1>
        <Link to={`/movie/${movie.movie_id}`} className="text-sm font-medium text-gray-400 hover:text-white">View details →</Link>
      </div>

      {canWatch(movie, user) ? <TrailerPlayer url={movie.trailer_url} title={movie.title} autoplay /> : <Paywall movie={movie} user={user} />}

      <p className="mt-4 flex items-center gap-2 text-xs text-gray-500">
        <Lock className="h-3.5 w-3.5" /> Streaming only. Downloading content is not permitted.
      </p>
    </div>
  );
}
