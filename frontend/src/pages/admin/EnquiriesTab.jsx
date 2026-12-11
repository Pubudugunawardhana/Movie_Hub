import { toast } from 'sonner';
import { CheckCircle2, Inbox, Mail, RotateCcw, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { cn } from '../../lib/utils';
import EmptyState from '../../components/EmptyState';

export default function EnquiriesTab({ enquiries, loading, reload }) {
  const run = async (request, message) => {
    try {
      await request();
      toast.success(message);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggle = (e) =>
    run(() => api.put(`/enquiries/${e._id}`, { status: e.status === 'pending' ? 'resolved' : 'pending' }), 'Enquiry updated');

  const remove = (e) => {
    if (!window.confirm(`Delete the message from ${e.name}?`)) return;
    run(() => api.delete(`/enquiries/${e._id}`), 'Enquiry deleted');
  };

  if (loading) return <div className="grid gap-4 md:grid-cols-2">{[1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-white/5" />)}</div>;
  if (!enquiries.length) return <EmptyState icon={Inbox} title="Inbox zero" description="No messages from members yet." />;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {enquiries.map((e) => (
        <article key={e._id} className={cn('card flex flex-col p-5', e.status === 'pending' && 'border-amber-500/30')}>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{e.name}</h3>
              <p className="truncate text-sm text-gray-400">{e.email}</p>
            </div>
            <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize', e.status === 'resolved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300')}>
              {e.status}
            </span>
          </div>
          <p className="mb-2 flex-1 whitespace-pre-line rounded-xl bg-black/30 p-3 text-sm text-gray-300">{e.message}</p>
          <p className="mb-4 text-xs text-gray-500">{new Date(e.createdAt).toLocaleString()}</p>
          <div className="flex gap-2">
            <a href={`mailto:${e.email}?subject=${encodeURIComponent('Re: your MovieHub enquiry')}`} className="btn-secondary flex-1 py-2 text-sm"><Mail className="h-4 w-4" /> Reply</a>
            <button type="button" onClick={() => toggle(e)} className="btn-secondary flex-1 py-2 text-sm">
              {e.status === 'pending' ? <><CheckCircle2 className="h-4 w-4" /> Resolve</> : <><RotateCcw className="h-4 w-4" /> Reopen</>}
            </button>
            <button type="button" onClick={() => remove(e)} aria-label="Delete enquiry" className="rounded-xl p-2 text-red-400 transition hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
          </div>
        </article>
      ))}
    </div>
  );
}
