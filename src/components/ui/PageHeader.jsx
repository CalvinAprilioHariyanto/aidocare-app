/**
 * Standard page title block used by every signed-in page.
 * Left-aligned title + optional one-line description, actions on the right.
 */
export function PageHeader({ title, description, actions, back }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back}
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-text-primary sm:text-[28px]">
          {title}
        </h1>
        {description && <p className="mt-1.5 text-[15px] text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
