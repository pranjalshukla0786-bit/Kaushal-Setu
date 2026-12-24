const statusStyles: Record<string, string> = {
  'Potential gap': 'bg-rose-50 text-rose-700 border-rose-200',
  'Covered': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Needs review': 'bg-amber-50 text-amber-700 border-amber-200',
  'Insufficient evidence': 'bg-slate-100 text-slate-600 border-slate-200',
  'Draft': 'bg-slate-100 text-slate-600 border-slate-200',
  'Awaiting employer validation': 'bg-blue-50 text-blue-700 border-blue-200',
  'Validated': 'bg-teal-50 text-teal-700 border-teal-200',
  'Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Rejected': 'bg-rose-50 text-rose-700 border-rose-200',
  'Needs more evidence': 'bg-amber-50 text-amber-700 border-amber-200',
  'Confirmed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Questioned': 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function StatusBadge({ status }: { status: string }) {
  const style = statusStyles[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {status}
    </span>
  );
}
