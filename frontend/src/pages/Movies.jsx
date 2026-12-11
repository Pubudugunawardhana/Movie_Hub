import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, SlidersHorizontal } from 'lucide-react';
import useApi from '../hooks/useApi';
import { MovieGrid } from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import { LANGUAGES } from '../lib/constants';
import { cn } from '../lib/utils';

const SORTS = {
  rating: { label: 'Top rated', fn: (a, b) => (b.ibm_rating || 0) - (a.ibm_rating || 0) },
  newest: { label: 'Newest', fn: (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0) },
  title: { label: 'A - Z', fn: (a, b) => a.title.localeCompare(b.title) },
};

const pill = (active) =>
  cn(
    'shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition',
    active ? 'border-white bg-white text-black' : 'border-white/15 bg-white/5 text-gray-300 hover:border-white/40 hover:text-white'
  );

export default function Movies() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const language = params.get('language') || '';
  const type = params.get('type') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'rating';

  const { data: movies = [], loading, error } = useApi('/movies');
  const { data: categories = [] } = useApi('/categories');

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(
    () =>
      movies
        .filter((m) => !category || m.category?._id === category)
        .filter((m) => !language || m.language === language)
        .filter((m) => !type || m.type === type)
        .sort(SORTS[sort].fn),
    [movies, category, language, type, sort]
  );

  const activeCategory = categories.find((c) => c._id === category);

  return (
    <div className="mx-auto max-w-[1600px] px-6 pt-28 md:px-12">
      <header className="mb-8">
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">{activeCategory ? activeCategory.name : 'Browse'}</h1>
        <p className="mt-2 text-gray-400">
          {loading ? 'Loading titles...' : `${filtered.length} ${filtered.length === 1 ? 'title' : 'titles'}`}
        </p>
      </header>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button type="button" onClick={() => setFilter('category', '')} className={pill(!category)}>All Genres</button>
        {categories.map((c) => (
          <button key={c._id} type="button" onClick={() => setFilter('category', c._id)} className={pill(category === c._id)}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <SlidersHorizontal className="h-4 w-4 text-gray-500" />
        <select value={language} onChange={(e) => setFilter('language', e.target.value)} aria-label="Language" className="input w-auto py-2 text-sm">
          <option value="">All languages</option>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={type} onChange={(e) => setFilter('type', e.target.value)} aria-label="Type" className="input w-auto py-2 text-sm">
          <option value="">Movies & series</option>
          <option value="movie">Movies</option>
          <option value="series">Series</option>
        </select>
        <select value={sort} onChange={(e) => setFilter('sort', e.target.value)} aria-label="Sort by" className="input w-auto py-2 text-sm">
          {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
        </select>
        {(category || language || type) && (
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-sm font-medium text-primary hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {error ? (
        <EmptyState icon={Film} title="Couldn't load movies" description={error} />
      ) : !loading && filtered.length === 0 ? (
        <EmptyState icon={Film} title="No titles match these filters" description="Try another genre or language." />
      ) : (
        <MovieGrid movies={filtered} loading={loading} />
      )}
    </div>
  );
}
