import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard, { MovieCardSkeleton } from './MovieCard';

export default function MovieRow({ title, movies = [], loading = false, id }) {
  const rowRef = useRef(null);

  const scroll = (direction) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({ left: (direction === 'left' ? -1 : 1) * row.clientWidth * 0.9, behavior: 'smooth' });
  };

  if (!loading && movies.length === 0) return null;

  return (
    <section id={id} className="relative scroll-mt-24">
      <div className="mb-3 flex items-end justify-between">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        {!loading && (
          <div className="hidden gap-2 md:flex">
            <button type="button" onClick={() => scroll('left')} aria-label={`Scroll ${title} left`} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/15">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => scroll('right')} aria-label={`Scroll ${title} right`} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/15">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <div ref={rowRef} className="scrollbar-hide -mx-1 flex snap-x gap-3 overflow-x-auto px-1 py-2 md:gap-4">
        {loading
          ? Array.from({ length: 7 }, (_, i) => <MovieCardSkeleton key={i} className="w-36 shrink-0 md:w-44 lg:w-48" />)
          : movies.map((movie) => (
              <MovieCard key={movie._id || movie.movie_id} movie={movie} className="w-36 shrink-0 snap-start md:w-44 lg:w-48" />
            ))}
      </div>
    </section>
  );
}
