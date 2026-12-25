import { Compass } from 'lucide-react';

export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3">
      <Compass className="h-9 w-9 animate-spin text-brand-500" />
      <p className="text-sm text-slate-500">Loading IntelliTrip...</p>
    </div>
  );
}
