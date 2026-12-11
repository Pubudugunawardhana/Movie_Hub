import { useMemo } from 'react';
import { toast } from 'sonner';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Receipt, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { formatCurrency } from '../../lib/utils';
import EmptyState from '../../components/EmptyState';

const TOOLTIP_STYLE = { background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' };
const PLAN_COLORS = { basic: '#94a3b8', standard: '#e50914', premium: '#f59e0b' };

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export default function AnalyticsTab({ users, transactions, reload }) {
  const monthly = useMemo(() => {
    const buckets = new Map();
    [...transactions]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .forEach((t) => {
        const label = new Date(t.createdAt).toLocaleString('en-US', { month: 'short', year: 'numeric' });
        buckets.set(label, (buckets.get(label) || 0) + t.amount);
      });
    return [...buckets].map(([name, revenue]) => ({ name, revenue: Number(revenue.toFixed(2)) }));
  }, [transactions]);

  const byPlan = useMemo(() => {
    const counts = users.filter((u) => u.subscribed).reduce((acc, u) => ({ ...acc, [u.plan]: (acc[u.plan] || 0) + 1 }), {});
    const free = users.filter((u) => !u.subscribed).length;
    return [...Object.entries(counts).map(([name, value]) => ({ name, value })), { name: 'free', value: free }].filter((d) => d.value > 0);
  }, [users]);

  const downloadCSV = () => {
    const rows = [
      ['Date', 'Name', 'Email', 'Plan', 'Amount (USD)', 'Stripe Payment ID'],
      ...transactions.map((t) => [
        new Date(t.createdAt).toISOString(),
        t.user?.name || 'Deleted user',
        t.user?.email || '',
        t.plan,
        t.amount.toFixed(2),
        t.paymentIntentId || '',
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: `moviehub-transactions-${new Date().toISOString().slice(0, 10)}.csv` });
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearAll = async () => {
    if (!window.confirm('Delete ALL transaction history? This cannot be undone.')) return;
    try {
      await api.delete('/transactions');
      toast.success('Transaction history cleared');
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const total = transactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-400">Total revenue</p>
          <p className="text-3xl font-black">{formatCurrency(total)}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={downloadCSV} disabled={!transactions.length} className="btn-secondary"><Download className="h-4 w-4" /> Export CSV</button>
          <button type="button" onClick={clearAll} disabled={!transactions.length} className="btn-danger"><Trash2 className="h-4 w-4" /> Clear</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <h3 className="mb-4 font-bold">Monthly revenue</h3>
          <div className="h-72">
            {monthly.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.04)' }} formatter={(v) => [formatCurrency(v), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#e50914" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-sm text-gray-500">No revenue data yet</div>
            )}
          </div>
        </section>

        <section className="card p-6">
          <h3 className="mb-4 font-bold">Members by plan</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byPlan} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={4} stroke="none">
                  {byPlan.map((d) => <Cell key={d.name} fill={PLAN_COLORS[d.name] || '#3f3f46'} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend formatter={(v) => <span className="capitalize text-gray-300">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="card overflow-x-auto">
        <h3 className="border-b border-white/10 px-5 py-4 font-bold">Transactions</h3>
        {transactions.length === 0 ? (
          <EmptyState icon={Receipt} title="No transactions yet" className="border-0" />
        ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id} className="border-t border-white/5">
                  <td className="px-5 py-3 text-gray-400">{new Date(t.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-3">{t.user?.email || <span className="text-gray-500">Deleted user</span>}</td>
                  <td className="px-5 py-3 capitalize">{t.plan}</td>
                  <td className="px-5 py-3 text-right font-semibold text-emerald-400">{formatCurrency(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
