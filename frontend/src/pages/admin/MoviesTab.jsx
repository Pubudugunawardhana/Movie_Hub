import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Clapperboard, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { LANGUAGES } from '../../lib/constants';
import { onPosterError, posterOf } from '../../lib/utils';
import EmptyState from '../../components/EmptyState';
import MovieForm from './MovieForm';

export default function MoviesTab({ movies, categories, actors, loading, reload }) {
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('');
  const [type, setType] = useState('');
  // null = list view, {} = new movie, movie object = editing
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(
    () =>
      movies.filter(
        (m) =>
          m.title.toLowerCase().includes(search.toLowerCase()) &&
          (!language || m.language === language) &&
          (!type || m.type === type)
      ),
    [movies, search, language, type]
  );

  const remove = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}"? Its reviews will also be removed.`)) return;
    try {
      await api.delete(`/movies/${movie.movie_id}`);
      toast.success('Movie deleted');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (editing) {
    return (
      <MovieForm
        movie={editing.movie_id ? editing : null}
        categories={categories}
        actors={actors}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search titles..." aria-label="Search titles" className="input py-2 pl-9" />
        </div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className="input w-auto py-2">
          <option value="">All languages</option>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type" className="input w-auto py-2">
          <option value="">All types</option>
          <option value="movie">Movies</option>
          <option value="series">Series</option>
        </select>
        <button type="button" onClick={() => setEditing({})} className="btn-primary">
          <Plus className="h-4 w-4" /> Add title
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Clapperboard} title="No titles found" description="Try a different search, or add a new title." />
      ) : (
        <ul className="space-y-3">
          {filtered.map((movie) => (
            <li key={movie._id} className="card flex items-center gap-4 p-3 pr-4 transition hover:border-white/20">
              <img src={posterOf(movie)} onError={onPosterError} alt="" className="h-20 w-14 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{movie.title}</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded bg-white/10 px-2 py-0.5">{movie.language}</span>
                  <span className="rounded bg-white/10 px-2 py-0.5 capitalize">{movie.type}</span>
                  {movie.category?.name && <span className="rounded bg-primary/15 px-2 py-0.5 text-red-300">{movie.category.name}</span>}
                  {movie.is_sample && <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">Free</span>}
                  <span className="flex items-center gap-1 rounded bg-yellow-500/10 px-2 py-0.5 text-yellow-300">
                    <Star className="h-3 w-3 fill-current" /> {movie.ibm_rating || 0}
                  </span>
                </div>
              </div>
              <button type="button" onClick={() => setEditing(movie)} aria-label={`Edit ${movie.title}`} className="rounded-lg p-2 text-sky-400 transition hover:bg-sky-500/10">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => remove(movie)} aria-label={`Delete ${movie.title}`} className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
