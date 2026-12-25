import { AlertTriangle, RotateCw } from 'lucide-react';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-rose-50/60 py-14 px-6 text-center">
      <AlertTriangle className="mb-3 h-9 w-9 text-rose-400" />
      <p className="max-w-sm text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-4">
          <RotateCw className="h-4 w-4" /> Retry
        </button>
      )}
    </div>
  );
}
