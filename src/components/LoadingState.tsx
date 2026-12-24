import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading data...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}
