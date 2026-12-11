import { Link } from 'react-router-dom';
import { Clapperboard } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Logo({ className, onClick }) {
  return (
    <Link to="/" onClick={onClick} className={cn('flex items-center gap-2 font-black tracking-tight text-2xl', className)} aria-label="MovieHub home">
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-red-800 shadow-lg shadow-primary/30">
        <Clapperboard className="w-5 h-5 text-white" />
      </span>
      <span>
        Movie<span className="text-primary">Hub</span>
      </span>
    </Link>
  );
}
