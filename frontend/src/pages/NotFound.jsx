import { Link } from 'react-router-dom';
import { Popcorn } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="grid min-h-[80vh] place-items-center px-6 pt-16 text-center">
      <div>
        <Popcorn className="mx-auto h-16 w-16 text-primary" />
        <p className="mt-6 text-7xl font-black tracking-tight">404</p>
        <h1 className="mt-2 text-2xl font-bold">This scene didn&apos;t make the final cut</h1>
        <p className="mt-2 text-gray-400">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/movies" className="btn-secondary">Browse Movies</Link>
        </div>
      </div>
    </div>
  );
}
