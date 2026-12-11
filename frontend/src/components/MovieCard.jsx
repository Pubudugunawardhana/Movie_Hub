import { Link, useNavigate } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { cn, onPosterError, posterOf, yearOf } from '../lib/utils';

export default function MovieCard({ movie, className }) {
  const navigate = useNavigate();
  const year = yearOf(movie.release_date);

  return (
    <Link
      to={`/movie/${movie.movie_id}`}
      className={cn(
        'group relative block aspect-[2/3] overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 shadow-lg',
        'transition duration-300 hover:-translate-y-1 hover:ring-primary/60 hover:shadow-2xl hover:shadow-primary/10',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        className
      )}
    >
      <img
        src={posterOf(movie)}
        onError={onPosterError}
        alt={movie.title}
        loading="lazy"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />

      {movie.is_sample && (
        <span className="absolute left-2 top-2 rounded-md bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black">
          Free
        </span>
      )}
      {movie.ibm_rating > 0 && (
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold backdrop-blur">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          {Number(movie.ibm_rating).toFixed(1)}
        </span>
      )}

      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/40 to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <h3 className="line-clamp-2 text-sm font-bold">{movie.title}</h3>
        <p className="mt-1 text-[11px] text-gray-300">
          {[year, movie.language, movie.category?.name].filter(Boolean).join(' • ')}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            navigate(`/watch/${movie.movie_id}`);
          }}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white py-1.5 text-xs font-bold text-black transition hover:bg-gray-200"
        >
          <Play className="h-3.5 w-3.5 fill-current" /> Play
        </button>
      </div>
    </Link>
  );
}

export function MovieCardSkeleton({ className }) {
  return <div className={cn('aspect-[2/3] rounded-xl bg-white/5 animate-pulse', className)} />;
}

export function MovieGrid({ movies, loading, skeletonCount = 10 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {loading
        ? Array.from({ length: skeletonCount }, (_, i) => <MovieCardSkeleton key={i} />)
        : movies.map((movie) => <MovieCard key={movie._id || movie.movie_id} movie={movie} />)}
    </div>
  );
}
