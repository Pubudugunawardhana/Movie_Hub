import { CheckCircle2, Clapperboard, DollarSign, Users } from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import { formatCurrency, onPosterError, posterOf } from '../../lib/utils';

export default function OverviewTab({ movies, users, transactions, onNavigate }) {
  const revenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const subscribed = users.filter((u) => u.subscribed).length;
  const recentMovies = [...movies].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const newestUsers = [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Clapperboard} label="Titles" value={movies.length} />
        <StatCard icon={Users} label="Members" value={users.length} accent="text-sky-400 bg-sky-500/15" />
        <StatCard icon={CheckCircle2} label="Subscribers" value={subscribed} accent="text-emerald-400 bg-emerald-500/15" />
        <StatCard icon={DollarSign} label="Total revenue" value={formatCurrency(revenue)} accent="text-amber-400 bg-amber-500/15" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold">Recently added</h3>
            <button type="button" onClick={() => onNavigate('movies')} className="text-xs font-semibold text-primary hover:underline">View all</button>
          </div>
          <ul className="space-y-3">
            {recentMovies.map((m) => (
              <li key={m._id} className="flex items-center gap-3">
                <img src={posterOf(m)} onError={onPosterError} alt="" className="h-14 w-10 rounded-md object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{m.title}</p>
                  <p className="text-xs capitalize text-gray-500">{m.language} • {m.type}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold">Newest members</h3>
            <button type="button" onClick={() => onNavigate('users')} className="text-xs font-semibold text-primary hover:underline">View all</button>
          </div>
          <ul className="space-y-3">
            {newestUsers.map((u) => (
              <li key={u._id} className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sky-500/15 font-bold text-sky-300">{u.name?.[0]?.toUpperCase()}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="text-xs text-gray-500">Joined {new Date(u.createdAt).toLocaleDateString()}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold">Latest payments</h3>
            <button type="button" onClick={() => onNavigate('analytics')} className="text-xs font-semibold text-primary hover:underline">View all</button>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-500">No payments yet.</p>
          ) : (
            <ul className="space-y-3">
              {transactions.slice(0, 5).map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{t.user?.email || 'Deleted user'}</p>
                    <p className="text-xs capitalize text-gray-500">{t.plan} • {new Date(t.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-emerald-400">+{formatCurrency(t.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
