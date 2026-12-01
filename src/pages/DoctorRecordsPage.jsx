import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CaretRight, ClipboardText, MagnifyingGlass, Pill, WarningCircle } from '@phosphor-icons/react';
import { listPatients, listMedicalRecords } from '../services/doctorService';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function DoctorRecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        const patientsData = await listPatients();
        const patients = patientsData.patients || [];
        const recordsPerPatient = await Promise.all(
          patients.map((p) =>
            listMedicalRecords(p.id)
              .then((d) =>
                (d.records || []).map((r) => ({
                  ...r,
                  patientName: `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Unnamed patient',
                  patientId: p.id,
                }))
              )
              .catch(() => [])
          )
        );
        if (active) setRecords(recordsPerPatient.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) =>
      [r.title, r.patientName, r.diagnosis].filter(Boolean).some((v) => v.toLowerCase().includes(q))
    );
  }, [records, search]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Medical records" description="Every note you’ve written, newest first. Open one to see the patient." />

      {records.length > 0 && (
        <div className="relative w-full max-w-md">
          <MagnifyingGlass size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-placeholder" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search records"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, patient, or diagnosis"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-11 pr-4 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
          Records didn’t load: {error}
        </p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={ClipboardText}
            title={search ? 'No records match' : 'No records yet'}
            description={search ? 'Try a different word.' : 'Open a patient to write your first note after a visit.'}
            action={!search && <Link to="/doctor/patients" className={buttonClass({ size: 'sm' })}>Go to patients</Link>}
          />
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-surface">
          {filtered.map((record, index) => (
            <li key={record.id} className={index > 0 ? 'border-t border-border' : ''}>
              <Link
                to={`/doctor/patients/${record.patientId}`}
                className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-surface-muted/60 sm:px-6"
              >
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-mint text-primary">
                  <ClipboardText size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-[15px] font-semibold text-text-primary">{record.title}</p>
                    {record.status === 'ARCHIVED' && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Archived</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-text-secondary">{record.patientName}</p>
                  {record.diagnosis && <p className="mt-1 truncate text-sm text-text-muted">Diagnosis: {record.diagnosis}</p>}
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                    <span>{fmtDate(record.createdAt)}</span>
                    {record.prescriptions?.length > 0 && (
                      <span className="inline-flex items-center gap-1 font-medium text-primary-700">
                        <Pill size={14} aria-hidden="true" />
                        {record.prescriptions.length} {record.prescriptions.length === 1 ? 'prescription' : 'prescriptions'}
                      </span>
                    )}
                  </p>
                </div>
                <CaretRight size={18} className="mt-2.5 shrink-0 text-text-placeholder" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
