import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Tags, Trash2, UserRound, X } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import ImagePreview from '../../components/admin/ImagePreview';

function Categories({ categories, reload, reloadMovies }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.post('/categories', { name: name.trim() });
      setName('');
      toast.success('Genre added');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete the "${c.name}" genre? Titles in it will become uncategorised.`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      toast.success('Genre deleted');
      reload();
      reloadMovies();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <section className="card p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold"><Tags className="h-5 w-5 text-primary" /> Genres</h3>
      <form onSubmit={add} className="mb-5 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New genre, e.g. Sci-Fi" aria-label="New genre name" maxLength={40} className="input py-2" />
        <button type="submit" disabled={saving || !name.trim()} className="btn-primary py-2">Add</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <span key={c._id} className="group flex items-center gap-1 rounded-full border border-white/10 bg-white/5 py-1 pl-3 pr-1 text-sm">
            {c.name}
            <button type="button" onClick={() => remove(c)} aria-label={`Delete ${c.name}`} className="rounded-full p-1 text-gray-500 transition hover:bg-red-500/20 hover:text-red-400">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}

function Actors({ actors, reload, reloadMovies }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditing(null);
    setName('');
    setPhoto(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (actor) => {
    setEditing(actor);
    setName(actor.name);
    setPhoto(null);
    setFileKey((k) => k + 1);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const body = new FormData();
      body.append('name', name.trim());
      if (photo) body.append('photo', photo);
      if (editing) await api.put(`/actors/${editing._id}`, body);
      else await api.post('/actors', body);
      toast.success(editing ? 'Actor updated' : 'Actor added');
      reset();
      reload();
      if (editing) reloadMovies();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (actor) => {
    if (!window.confirm(`Delete ${actor.name}? They will be removed from all titles.`)) return;
    try {
      await api.delete(`/actors/${actor._id}`);
      toast.success('Actor deleted');
      if (editing?._id === actor._id) reset();
      reload();
      reloadMovies();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <section className="card p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold"><UserRound className="h-5 w-5 text-sky-400" /> Cast members</h3>
      <form onSubmit={save} className="mb-5 space-y-3 rounded-xl border border-white/10 bg-black/20 p-4">
        <p className="text-sm font-semibold">{editing ? `Editing ${editing.name}` : 'Add a cast member'}</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" aria-label="Actor name" maxLength={80} className="input py-2" />
        <div className="flex items-center gap-3">
          <ImagePreview file={photo} fallback={editing?.photo_url} className="h-12 w-12 shrink-0 rounded-full ring-1 ring-white/10" />
          <input key={fileKey} type="file" accept="image/*" aria-label="Actor photo" onChange={(e) => setPhoto(e.target.files?.[0] || null)} className="input py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sky-500/20 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-sky-300" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={saving || !name.trim()} className="btn-primary py-2">{saving ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
          {editing && <button type="button" onClick={reset} className="btn-secondary py-2">Cancel</button>}
        </div>
      </form>

      <ul className="scrollbar-thin max-h-[480px] space-y-2 overflow-y-auto pr-1">
        {actors.map((a) => (
          <li key={a._id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2 pr-3">
            {a.photo_url ? (
              <img src={a.photo_url} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><UserRound className="h-5 w-5 text-gray-500" /></span>
            )}
            <span className="flex-1 truncate text-sm font-medium">{a.name}</span>
            <button type="button" onClick={() => startEdit(a)} aria-label={`Edit ${a.name}`} className="rounded-lg p-2 text-sky-400 transition hover:bg-sky-500/10"><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => remove(a)} aria-label={`Delete ${a.name}`} className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function MetadataTab({ categories, actors, reloadCategories, reloadActors, reloadMovies }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Categories categories={categories} reload={reloadCategories} reloadMovies={reloadMovies} />
      <Actors actors={actors} reload={reloadActors} reloadMovies={reloadMovies} />
    </div>
  );
}
