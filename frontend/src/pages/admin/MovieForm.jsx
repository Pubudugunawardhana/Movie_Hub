import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Check, Search, UserRound } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { LANGUAGES } from '../../lib/constants';
import { cn, getYouTubeId } from '../../lib/utils';
import ImagePreview from '../../components/admin/ImagePreview';

const toDateInput = (date) => (date ? new Date(date).toISOString().slice(0, 10) : '');

const initialForm = (movie) => ({
  title: movie?.title || '',
  summary: movie?.summary || '',
  director: movie?.director || '',
  language: movie?.language || 'English',
  type: movie?.type || 'movie',
  category: movie?.category?._id || movie?.category || '',
  ibm_rating: movie?.ibm_rating ?? 0,
  runtime_minutes: movie?.runtime_minutes ?? '',
  release_date: toDateInput(movie?.release_date),
  trailer_url: movie?.trailer_url || '',
  is_sample: Boolean(movie?.is_sample),
  actors: movie?.actors?.map((a) => a._id || a) || [],
});

export default function MovieForm({ movie, categories, actors, onCancel, onSaved }) {
  const [form, setForm] = useState(() => initialForm(movie));
  const [poster, setPoster] = useState(null);
  const [actorQuery, setActorQuery] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const onChange = (e) => set(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);

  const toggleActor = (id) =>
    set('actors', form.actors.includes(id) ? form.actors.filter((a) => a !== id) : [...form.actors, id]);

  const visibleActors = useMemo(
    () => actors.filter((a) => a.name.toLowerCase().includes(actorQuery.toLowerCase())),
    [actors, actorQuery]
  );

  const youtubeId = getYouTubeId(form.trailer_url);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'actors') value.forEach((id) => body.append('actors', id));
        else body.append(key, value);
      });
      // Make sure an empty actor list is still sent (clears the cast)
      if (form.actors.length === 0) body.append('actors', '');
      if (poster) body.append('poster', poster);

      if (movie) await api.put(`/movies/${movie.movie_id}`, body);
      else await api.post('/movies', body);

      toast.success(movie ? 'Changes saved' : 'Title added');
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-6 md:p-8">
      <div className="mb-6 flex items-center gap-3">
        <button type="button" onClick={onCancel} aria-label="Back to list" className="rounded-lg p-2 transition hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold">{movie ? `Edit "${movie.title}"` : 'Add a new title'}</h2>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="label">Title *</label>
            <input id="title" name="title" required value={form.title} onChange={onChange} className="input" />
          </div>
          <div>
            <label htmlFor="summary" className="label">Synopsis</label>
            <textarea id="summary" name="summary" rows={4} value={form.summary} onChange={onChange} className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="language" className="label">Language</label>
              <select id="language" name="language" value={form.language} onChange={onChange} className="input">
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="type" className="label">Type</label>
              <select id="type" name="type" value={form.type} onChange={onChange} className="input">
                <option value="movie">Movie</option>
                <option value="series">Series</option>
              </select>
            </div>
            <div>
              <label htmlFor="category" className="label">Genre</label>
              <select id="category" name="category" value={form.category} onChange={onChange} className="input">
                <option value="">None</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ibm_rating" className="label">Rating (0-10)</label>
              <input id="ibm_rating" name="ibm_rating" type="number" min={0} max={10} step={0.1} value={form.ibm_rating} onChange={onChange} className="input" />
            </div>
            <div>
              <label htmlFor="release_date" className="label">Release date</label>
              <input id="release_date" name="release_date" type="date" value={form.release_date} onChange={onChange} className="input" />
            </div>
            <div>
              <label htmlFor="runtime_minutes" className="label">Runtime (min)</label>
              <input id="runtime_minutes" name="runtime_minutes" type="number" min={0} value={form.runtime_minutes} onChange={onChange} className="input" />
            </div>
          </div>
          <div>
            <label htmlFor="director" className="label">Director</label>
            <input id="director" name="director" value={form.director} onChange={onChange} className="input" />
          </div>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
            <input type="checkbox" name="is_sample" checked={form.is_sample} onChange={onChange} className="h-4 w-4 accent-primary" />
            <span>
              <span className="block text-sm font-semibold">Free to watch</span>
              <span className="text-xs text-gray-400">Anyone can play this title without a subscription.</span>
            </span>
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="trailer_url" className="label">Trailer URL (YouTube)</label>
            <input id="trailer_url" name="trailer_url" type="url" value={form.trailer_url} onChange={onChange} placeholder="https://www.youtube.com/watch?v=..." className="input" />
            {form.trailer_url && (
              <p className={cn('mt-1.5 text-xs', youtubeId ? 'text-emerald-400' : 'text-amber-400')}>
                {youtubeId ? 'Valid YouTube link detected' : 'Not a YouTube link - it will be played as a direct video file'}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="poster" className="label">Poster image (max 2 MB)</label>
            <div className="flex items-start gap-4">
              <ImagePreview file={poster} fallback={movie?.poster_url} className="h-32 w-24 shrink-0 rounded-lg ring-1 ring-white/10" />
              <input
                id="poster"
                type="file"
                accept="image/*"
                onChange={(e) => setPoster(e.target.files?.[0] || null)}
                className="input text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary/20 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-red-300"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label mb-0">Cast</span>
              <span className="text-xs text-gray-500">{form.actors.length} selected</span>
            </div>
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input value={actorQuery} onChange={(e) => setActorQuery(e.target.value)} placeholder="Filter actors..." aria-label="Filter actors" className="input py-2 pl-9 text-sm" />
            </div>
            <div className="scrollbar-thin flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-xl border border-white/10 bg-black/30 p-3">
              {visibleActors.length === 0 && <p className="text-sm text-gray-500">No actors found. Add them in "Genres & Cast".</p>}
              {visibleActors.map((a) => {
                const selected = form.actors.includes(a._id);
                return (
                  <button
                    key={a._id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleActor(a._id)}
                    className={cn(
                      'flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition',
                      selected ? 'border-primary bg-primary/20' : 'border-white/10 bg-white/5 hover:border-white/30'
                    )}
                  >
                    {a.photo_url ? (
                      <img src={a.photo_url} alt="" className="h-6 w-6 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10"><UserRound className="h-3.5 w-3.5" /></span>
                    )}
                    {a.name}
                    {selected && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex gap-3 border-t border-white/10 pt-6">
        <button type="submit" disabled={saving} className="btn-primary px-8">{saving ? 'Saving...' : movie ? 'Save changes' : 'Add title'}</button>
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}
