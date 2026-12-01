/**
 * Empty or not-yet-available state. Tells the user what's missing and what to do next.
 * `icon` is a Phosphor icon component (e.g. CalendarBlank).
 */
export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-4 py-10 text-center ${className}`}>
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-mint text-primary">
          <Icon size={24} aria-hidden="true" />
        </span>
      )}
      <p className="text-[15px] font-semibold text-text-primary">{title}</p>
      {description && <p className="mt-1 max-w-xs text-sm text-text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
