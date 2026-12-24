import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center">
        <AlertCircle className="w-6 h-6 text-rose-600" />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-700">Something went wrong</p>
      <p className="mt-1 text-sm text-slate-500 max-w-md text-center">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 btn-secondary">
          <RefreshCw className="w-4 h-4" />
          Try again
        </button>
      )}
    </div>
  );
}
