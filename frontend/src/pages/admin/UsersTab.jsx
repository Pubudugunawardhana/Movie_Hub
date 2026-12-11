import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Search, Trash2, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { cn } from '../../lib/utils';
import EmptyState from '../../components/EmptyState';

const Badge = ({ className, children }) => (
  <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', className)}>{children}</span>
);

export default function UsersTab({ users, loading, reload }) {
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q));
  }, [users, search]);

  const run = async (id, request, successMessage) => {
    setBusyId(id);
    try {
      await request();
      toast.success(successMessage);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = (u) => {
    const action = u.isActive === false ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} ${u.name}?`)) return;
    run(u._id, () => api.put(`/users/${u._id}/status`), `User ${action}d`);
  };

  const remove = (u) => {
    if (!window.confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    run(u._id, () => api.delete(`/users/${u._id}`), 'User deleted');
  };

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." aria-label="Search users" className="input py-2 pl-9" />
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/5" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 font-bold text-red-300">{u.name?.[0]?.toUpperCase()}</span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{u.name} {u.isAdmin && <Badge className="ml-1 bg-amber-500/15 text-amber-300">Admin</Badge>}</p>
                        <p className="truncate text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {u.subscribed ? <Badge className="bg-emerald-500/15 capitalize text-emerald-300">{u.plan !== 'none' ? u.plan : 'Subscribed'}</Badge> : <Badge className="bg-white/10 text-gray-400">Free</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    {u.isActive === false ? <Badge className="bg-red-500/15 text-red-300">Inactive</Badge> : <Badge className="bg-sky-500/15 text-sky-300">Active</Badge>}
                  </td>
                  <td className="px-5 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    {!u.isAdmin && (
                      <div className="flex justify-end gap-2">
                        <button type="button" disabled={busyId === u._id} onClick={() => toggleStatus(u)} className="btn-secondary px-3 py-1.5 text-xs">
                          {u.isActive === false ? 'Activate' : 'Deactivate'}
                        </button>
                        <button type="button" disabled={busyId === u._id} onClick={() => remove(u)} aria-label={`Delete ${u.name}`} className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
