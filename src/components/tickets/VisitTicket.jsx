import { QRCodeSVG } from 'qrcode.react';
import { Clock, MapPin, Stethoscope } from '@phosphor-icons/react';
import { Logo } from '../ui/Logo';

function formatDay(dateStr) {
  if (!dateStr) return '';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(time) {
  if (!time) return '';
  const [h, m] = time.split(':');
  return `${h.padStart(2, '0')}.${(m || '00').padStart(2, '0')}`;
}

/** What the QR encodes: enough for front-desk check-in to look the visit up. */
function visitQrValue(appointment) {
  return `AIDOCARE:VISIT:${appointment.id}:Q${appointment.queueNumber ?? '-'}:${appointment.date}T${appointment.time}`;
}

/**
 * Printable clinic queue ticket with a QR code for check-in.
 * Looks like a real paper ticket: header band, big queue number, perforation, QR stub.
 */
export function VisitTicket({ appointment, patientName, doctorName, specialty }) {
  const queue = appointment.queueNumber != null ? String(appointment.queueNumber).padStart(3, '0') : '—';
  const ref = String(appointment.id).replace(/-/g, '').slice(0, 10).toUpperCase();

  return (
    <article className="print-area mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-surface text-text-primary shadow-[0_24px_60px_-24px_rgb(15_23_42/0.45)] ring-1 ring-border">
      <header className="flex items-center justify-between bg-primary px-6 py-4 text-white">
        <div className="rounded-lg bg-white px-2 py-1">
          <Logo />
        </div>
        <div className="text-right">
          <p className="text-[11px] font-medium text-primary-100">Queue ticket</p>
          <p className="text-xs font-semibold">Aido Care Clinic</p>
        </div>
      </header>

      <div className="px-6 pb-5 pt-6 text-center">
        <p className="text-sm text-text-muted">Your queue number</p>
        <p className="mt-1 text-[64px] font-bold leading-none tracking-[-0.04em] text-primary tabular-nums">{queue}</p>
        <p className="mt-3 text-base font-semibold">{patientName}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-left text-sm">
          <div className="col-span-2 flex items-start gap-2 rounded-xl bg-surface-muted px-3 py-2.5">
            <Stethoscope size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <dt className="sr-only">Doctor</dt>
              <dd className="font-semibold">{doctorName}</dd>
              <dd className="text-xs text-text-muted">{specialty}</dd>
            </div>
          </div>
          <div className="rounded-xl bg-surface-muted px-3 py-2.5">
            <dt className="text-xs text-text-muted">Date</dt>
            <dd className="font-semibold">{formatDay(appointment.date)}</dd>
          </div>
          <div className="rounded-xl bg-surface-muted px-3 py-2.5">
            <dt className="flex items-center gap-1 text-xs text-text-muted"><Clock size={12} aria-hidden="true" />Time</dt>
            <dd className="font-semibold tabular-nums">{formatTime(appointment.time)}</dd>
          </div>
          <div className="col-span-2 flex items-center gap-2 px-1 text-xs text-text-muted">
            <MapPin size={14} aria-hidden="true" />
            {appointment.location || 'Aido Care Clinic, front desk on the ground floor'}
          </div>
        </dl>
      </div>

      {/* Perforation with notches */}
      <div className="relative h-0" aria-hidden="true">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#2a3341] print:bg-white" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#2a3341] print:bg-white" />
        <div className="mx-5 border-t-2 border-dashed border-border" />
      </div>

      <div className="flex items-center gap-4 px-6 py-5">
        <div className="rounded-xl border border-border bg-white p-2">
          <QRCodeSVG value={visitQrValue(appointment)} size={104} level="M" marginSize={0} title="Check-in QR code" />
        </div>
        <div className="min-w-0 text-left">
          <p className="text-sm font-semibold">Scan at the front desk</p>
          <p className="mt-0.5 text-xs leading-relaxed text-text-muted">Please arrive 15 minutes early and bring your ID.</p>
          <p className="mt-2 font-mono text-[11px] tracking-wider text-text-secondary">REF {ref}</p>
        </div>
      </div>
    </article>
  );
}
