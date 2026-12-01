import { useEffect, useRef } from 'react';
import { Printer, X } from '@phosphor-icons/react';
import { Button } from '../ui/Button';

/**
 * Full-screen viewer for a ticket or prescription slip, with Print and Close.
 * Dark backdrop so the "paper" stands out, like holding up a real ticket.
 */
export function TicketViewer({ open, onClose, title, children }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current?.();
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 px-4 py-6 sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={onClose}
    >
      <div className="mx-auto flex max-w-md flex-col gap-4" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between text-white">
          <p className="text-sm font-medium">{title}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Close"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
        <Button variant="outline" size="md" onClick={() => window.print()} className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20">
          <Printer size={18} aria-hidden="true" />
          Print or save as PDF
        </Button>
      </div>
    </div>
  );
}
