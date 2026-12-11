import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function FormAlert({ type = 'error', children }) {
  if (!children) return null;
  const Icon = type === 'error' ? AlertCircle : CheckCircle2;
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'mb-4 flex items-start gap-2 rounded-xl border p-3 text-sm',
        type === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
