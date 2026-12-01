/**
 * Content section on a page: white surface, hairline border, no shadow.
 * Use `title` for a section heading and `action` for a small link/button on the right.
 */
export function Panel({ title, description, action, children, className = '', bodyClassName = '', as: Tag = 'section' }) {
  return (
    <Tag className={`rounded-2xl border border-border bg-surface ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
          <div className="min-w-0">
            {title && <h2 className="text-base font-semibold text-text-primary">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-text-muted">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={`p-5 sm:p-6 ${title || action ? 'pt-4 sm:pt-4' : ''} ${bodyClassName}`}>{children}</div>
    </Tag>
  );
}
