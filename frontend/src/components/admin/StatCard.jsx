import { cn } from '../../lib/utils';

export default function StatCard({ icon: Icon, label, value, accent = 'text-primary bg-primary/15' }) {
  return (
    <div className="card p-5">
      <div className={cn('mb-4 grid h-10 w-10 place-items-center rounded-xl', accent)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-3xl font-black tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-gray-400">{label}</p>
    </div>
  );
}
