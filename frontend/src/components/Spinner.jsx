import { cn } from '../lib/utils';

export default function Spinner({ className }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn('w-10 h-10 rounded-full border-[3px] border-primary border-t-transparent animate-spin', className)}
    />
  );
}

export function PageLoader() {
  return (
    <div className="min-h-[70vh] grid place-items-center">
      <Spinner />
    </div>
  );
}
