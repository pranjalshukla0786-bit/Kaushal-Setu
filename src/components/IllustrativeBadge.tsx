import { Info } from 'lucide-react';

export default function IllustrativeBadge({ text = 'Illustrative sample data' }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-full text-xs font-medium text-amber-700">
      <Info className="w-3 h-3" />
      {text}
    </span>
  );
}
