import { cn } from '../lib/utils';

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl border border-white/10 bg-white/[0.02]', className)}>
      {Icon && (
        <div className="mb-4 grid place-items-center w-14 h-14 rounded-full bg-white/5">
          <Icon className="w-7 h-7 text-gray-400" />
        </div>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm text-gray-400 max-w-md">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
