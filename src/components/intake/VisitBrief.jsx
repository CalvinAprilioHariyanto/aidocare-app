import { Sparkle, WarningCircle } from '@phosphor-icons/react';

const severityStyle = {
  mild: 'bg-primary-50 text-primary-700',
  moderate: 'bg-amber-50 text-amber-700',
  severe: 'bg-red-50 text-red-700',
  unclear: 'bg-slate-100 text-slate-600',
};

/**
 * The pre-visit brief, as the doctor sees it. Prepared from the patient's own words; never a diagnosis.
 * `allergies` come from the patient profile, not from the AI.
 */
export function VisitBrief({ brief, allergies = [], compact = false }) {
  if (!brief) return null;
  const severity = brief.severity || 'unclear';

  return (
    <div className={`rounded-xl border ${brief.emergency ? 'border-red-200 bg-red-50/60' : 'border-border bg-surface-muted/40'} ${compact ? 'p-3.5' : 'p-4'}`}>
      {brief.emergency && (
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-800">
          <WarningCircle size={18} weight="fill" aria-hidden="true" />
          Patient reported possible emergency signs. They were told to seek emergency care.
        </p>
      )}

      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-text-muted">Main concern</dt>
        <dd className="font-semibold text-text-primary">{brief.mainConcern}</dd>

        <dt className="text-text-muted">How long</dt>
        <dd className="text-text-primary">{brief.duration}</dd>

        <dt className="text-text-muted">Severity</dt>
        <dd>
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${severityStyle[severity] || severityStyle.unclear}`}>
            {severity === 'unclear' ? 'Not stated' : severity}
          </span>
        </dd>

        {allergies.length > 0 && (
          <>
            <dt className="text-text-muted">Allergies</dt>
            <dd className="font-medium text-red-700">{allergies.join(', ')}</dd>
          </>
        )}

        {brief.notableDetails?.length > 0 && (
          <>
            <dt className="text-text-muted">Details</dt>
            <dd>
              <ul className="list-disc space-y-1 pl-4 text-text-primary marker:text-text-placeholder">
                {brief.notableDetails.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
      </dl>

      <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-text-muted">
        <Sparkle size={14} aria-hidden="true" />
        {brief.source === 'rules'
          ? 'Flagged automatically from the patient’s words.'
          : 'Summarized by AI from the patient’s own words. Not a diagnosis. Confirm with the patient.'}
      </p>
    </div>
  );
}
