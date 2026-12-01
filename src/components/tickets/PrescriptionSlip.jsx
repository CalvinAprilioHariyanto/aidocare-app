import { QRCodeSVG } from 'qrcode.react';
import { Logo } from '../ui/Logo';

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * A prescription laid out like a clinic prescription slip ("resep"): clinic header,
 * doctor and patient, an "R/" line per medicine, signature line, and a QR the pharmacy can scan.
 * It shows exactly what the doctor wrote; nothing here is generated.
 */
export function PrescriptionSlip({ record, patientName }) {
  const items = record.prescriptions || [];
  const doctorName = `dr. ${[record.doctor?.firstName, record.doctor?.lastName].filter(Boolean).join(' ')}`;
  const ref = String(record.id).replace(/-/g, '').slice(0, 10).toUpperCase();

  return (
    <article className="print-area mx-auto w-full max-w-md overflow-hidden rounded-2xl bg-[#fffef9] text-text-primary shadow-[0_24px_60px_-24px_rgb(15_23_42/0.45)] ring-1 ring-border">
      <header className="flex items-start justify-between gap-4 border-b-2 border-primary px-6 pb-4 pt-5">
        <div>
          <Logo />
          <p className="mt-1 text-xs text-text-muted">Aido Care Clinic</p>
        </div>
        <div className="text-right text-xs text-text-muted">
          <p className="font-semibold text-text-primary">{doctorName}</p>
          <p>{record.doctor?.specialty || 'General practice'}</p>
          <p>{formatDate(record.createdAt)}</p>
        </div>
      </header>

      <div className="px-6 py-5">
        <div className="flex justify-between text-sm">
          <p>
            <span className="text-text-muted">Patient: </span>
            <span className="font-semibold">{patientName}</span>
          </p>
          <p className="font-mono text-xs text-text-secondary">No. {ref}</p>
        </div>

        <ol className="mt-5 space-y-4">
          {items.map((rx, i) => {
            const stopped = String(rx.status || '').toUpperCase() === 'DISCONTINUED';
            return (
              <li key={rx.id || i} className={`flex gap-3 ${stopped ? 'opacity-55' : ''}`}>
                <span className="font-serif text-xl font-semibold italic text-primary" aria-hidden="true">R/</span>
                <div className="min-w-0 flex-1 border-b border-dashed border-border pb-3">
                  <p className={`font-semibold ${stopped ? 'line-through' : ''}`}>
                    {rx.medication} {rx.dosage && <span className="font-normal text-text-secondary">{rx.dosage}</span>}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {[rx.frequency, rx.duration].filter(Boolean).join(', for ')}
                  </p>
                  {rx.instructions && <p className="mt-0.5 text-sm text-text-muted">{rx.instructions}</p>}
                  {stopped && <p className="mt-1 text-xs font-semibold text-red-700">Stopped by your doctor</p>}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="rounded-lg border border-border bg-white p-1.5">
            <QRCodeSVG value={`AIDOCARE:RX:${record.id}`} size={76} level="M" marginSize={0} title="Prescription QR code" />
          </div>
          <div className="text-center">
            <div className="h-10 w-40 border-b border-text-secondary" aria-hidden="true" />
            <p className="mt-1 text-xs text-text-muted">{doctorName}</p>
          </div>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-text-muted">
          Take only as written by your doctor. Show this slip at the pharmacy. Ask your doctor or pharmacist if anything is unclear.
        </p>
      </div>
    </article>
  );
}
