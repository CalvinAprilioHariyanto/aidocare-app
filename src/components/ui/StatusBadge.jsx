/**
 * Appointment / queue status pill. Accepts backend enums (CONFIRMED) or lowercase (confirmed).
 */
const styles = {
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  confirmed: { label: 'Confirmed', className: 'bg-primary-50 text-primary-700', dot: 'bg-primary-500' },
  completed: { label: 'Completed', className: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
  no_show: { label: 'No-show', className: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
  waiting: { label: 'Waiting', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  called: { label: 'Called', className: 'bg-primary-50 text-primary-700', dot: 'bg-primary-500' },
  in_progress: { label: 'In progress', className: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  skipped: { label: 'Skipped', className: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
};

export function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toLowerCase().replace(/[\s-]/g, '_');
  const style = styles[key] || { label: status, className: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.className} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label || style.label}
    </span>
  );
}
