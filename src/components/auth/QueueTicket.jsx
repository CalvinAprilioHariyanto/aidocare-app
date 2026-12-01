import { Clock } from '@phosphor-icons/react';

/**
 * Illustrative clinic queue ticket shown on the login photo.
 * Mirrors the product's real concept: appointments get a queue number and a queue status.
 * The wrapper carries rotation, shadow and entrance motion; the inner card is masked for the notches.
 */
export function QueueTicket() {
  return (
    <div className="queue-ticket-wrap self-end">
      <div
        className="queue-ticket w-[280px] rounded-2xl bg-white text-text-primary"
        role="img"
        aria-label="Example queue ticket: number A-07, now serving A-05, about 12 minutes"
      >
        <div className="px-5 pb-4 pt-5">
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-text-muted">Your queue number</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              Waiting
            </span>
          </div>
          <p className="mt-1 text-[44px] font-bold leading-none tracking-[-0.03em] text-primary">A-07</p>
          <p className="mt-3 text-sm font-semibold">dr. Rina Hartono</p>
          <p className="text-xs text-text-muted">General practice, Room 2</p>
        </div>

        {/* Perforation line; the edge notches are cut out by the CSS mask on .queue-ticket */}
        <div className="mx-4 border-t border-dashed border-border" aria-hidden="true" />

        <div className="flex h-12 items-center justify-between px-5 text-xs">
          <span className="text-text-muted">
            Now serving <span className="font-semibold text-text-primary">A-05</span>
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-text-secondary">
            <Clock size={14} weight="bold" aria-hidden="true" />
            About 12 min
          </span>
        </div>
      </div>
    </div>
  );
}
