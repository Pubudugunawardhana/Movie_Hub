import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, SearchX } from 'lucide-react';
import useApi from '../hooks/useApi';
import { MovieGrid } from '../components/MovieCard';
import EmptyState from '../components/EmptyState';
import { LANGUAGES } from '../lib/constants';

function SearchBar({ initialQuery, onSearch }) {
  const [query, setQuery] = useState(initialQuery);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(query.trim());
      }}
      className="relative flex-1"
    >
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by title..."
        aria-label="Search by title"
        autoFocus
        className="input py-3.5 pl-12 pr-28"
      />
      <button type="submit" className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 py-2">Search</button>
    </form>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const language = params.get('language') || '';

  const apiParams = new URLSearchParams();
  if (q) apiParams.set('query', q);
  if (language) apiParams.set('language', language);
  const { data: movies = [], loading, error } = useApi(`/movies/search?${apiParams}`);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-[1600px] px-6 pt-28 md:px-12">
      <h1 className="mb-6 text-4xl font-black tracking-tight">Search</h1>

      <div className="mb-8 flex flex-col gap-3 md:flex-row">
        {/* key resets the input when the query changes from the navbar */}
        <SearchBar key={q} initialQuery={q} onSearch={(value) => update('q', value)} />
        <select value={language} onChange={(e) => update('language', e.target.value)} aria-label="Language" className="input md:w-52">
          <option value="">All languages</option>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {!loading && (
        <p className="mb-4 text-sm text-gray-400">
          {movies.length} {movies.length === 1 ? 'result' : 'results'}
          {q && <> for <span className="font-semibold text-white">&ldquo;{q}&rdquo;</span></>}
        </p>
      )}

      {error ? (
        <EmptyState icon={SearchX} title="Search failed" description={error} />
      ) : !loading && movies.length === 0 ? (
        <EmptyState icon={SearchX} title="No results found" description="Check the spelling or try a different language filter." />
      ) : (
        <MovieGrid movies={movies} loading={loading} />
      )}
    </div>
  );
}
