import { Phone, WarningOctagon } from '@phosphor-icons/react';

/** Shown instead of the visit form when the patient describes possible emergency signs. */
export function EmergencyNotice({ guidance }) {
  const numbers = guidance?.numbers || [
    { label: 'Ambulance (PSC 119)', phone: '119' },
    { label: 'Emergency line', phone: '112' },
  ];

  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5">
      <div className="flex items-start gap-3">
        <WarningOctagon size={28} weight="fill" className="shrink-0 text-red-600" aria-hidden="true" />
        <div>
          <p className="text-lg font-semibold text-red-900">{guidance?.title || 'This may need emergency care'}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-red-900/90">
            {guidance?.message ||
              'Don’t wait for your appointment. Call 119 for an ambulance, or go to the nearest emergency department (IGD) now.'}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 sm:pl-10">
        {numbers.map((n) => (
          <a
            key={n.phone}
            href={`tel:${n.phone}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
          >
            <Phone size={18} weight="fill" aria-hidden="true" />
            Call {n.phone}
            <span className="font-normal text-white/80">{n.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
