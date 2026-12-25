import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <Compass className="h-10 w-10 text-slate-300" />
      <h1 className="font-display text-2xl font-bold text-slate-900">Looks like you're off the map</h1>
      <p className="text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-4">
        Back to Home
      </Link>
    </div>
  );
}
