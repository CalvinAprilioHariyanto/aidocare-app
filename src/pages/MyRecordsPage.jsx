import { useEffect, useState } from 'react';
import { ClipboardText, FileText, Pill, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { PrescriptionSlip } from '../components/tickets/PrescriptionSlip';
import { TicketViewer } from '../components/tickets/TicketViewer';
import { useAuth } from '../context/AuthContext';
import { listMyRecords } from '../services/appointmentService';

function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-[15px] text-text-primary">{value}</dd>
    </div>
  );
}

/** The patient's own records from past visits, with prescriptions shown as printable slips. */
export function MyRecordsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openRecord, setOpenRecord] = useState(null);

  useEffect(() => {
    let active = true;
    listMyRecords()
      .then((data) => active && setRecords(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const patientName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Patient';

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <PageHeader title="Medical records" description="Notes and prescriptions your doctors wrote after each visit." />

        {loading ? (
          <div className="flex flex-col gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
            Your records didn’t load: {error}
          </p>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface">
            <EmptyState
              icon={FileText}
              title="No records yet"
              description="After a visit, your doctor’s notes and any prescriptions will appear here."
            />
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {records.map((record) => {
              const doctor = `dr. ${[record.doctor?.firstName, record.doctor?.lastName].filter(Boolean).join(' ')}`;
              const rxCount = record.prescriptions?.length || 0;
              return (
                <li key={record.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-mint text-primary">
                        <ClipboardText size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="text-base font-semibold text-text-primary">{record.title}</h2>
                        <p className="text-sm text-text-muted">{doctor}, {formatDate(record.createdAt)}</p>
                      </div>
                    </div>
                    {rxCount > 0 && (
                      <Button size="sm" variant="outline" onClick={() => setOpenRecord(record)}>
                        <Pill size={16} aria-hidden="true" />
                        View prescription ({rxCount})
                      </Button>
                    )}
                  </div>
                  <dl className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                    <Field label="Summary" value={record.summary} />
                    <Field label="Diagnosis" value={record.diagnosis} />
                    <Field label="Treatment" value={record.treatment} />
                    <Field label="Notes from your doctor" value={record.notes} />
                  </dl>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <TicketViewer open={Boolean(openRecord)} onClose={() => setOpenRecord(null)} title="Prescription">
        {openRecord && <PrescriptionSlip record={openRecord} patientName={patientName} />}
      </TicketViewer>
    </DashboardLayout>
  );
}
