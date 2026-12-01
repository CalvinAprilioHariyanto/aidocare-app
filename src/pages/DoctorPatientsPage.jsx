import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CaretRight, MagnifyingGlass, UsersThree, WarningCircle } from '@phosphor-icons/react';
import { listPatients } from '../services/doctorService';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';

function age(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

function fmtDate(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function DoctorPatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    return listPatients()
      .then((data) => setPatients(data.patients || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    listPatients()
      .then((data) => {
        if (active) setPatients(data.patients || []);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const name = `${p.firstName || ''} ${p.lastName || ''}`.toLowerCase();
      return name.includes(q) || (p.user?.email || '').toLowerCase().includes(q);
    });
  }, [patients, search]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Patients" description="Everyone who has booked a visit with you." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <MagnifyingGlass size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-placeholder" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search patients"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="h-11 w-full rounded-xl border border-border bg-surface pl-11 pr-4 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
        {!loading && !error && (
          <p className="text-sm text-text-muted" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'patient' : 'patients'}
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        {loading ? (
          <div className="flex flex-col gap-2 p-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-col items-center gap-3 p-10 text-center">
            <WarningCircle size={28} weight="fill" className="text-red-600" aria-hidden="true" />
            <p className="text-sm text-text-primary">The patient list didn’t load: {error}</p>
            <button type="button" onClick={load} className="text-sm font-semibold text-primary hover:underline">
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UsersThree}
            title={search ? 'No patients match' : 'No patients yet'}
            description={search ? 'Try another name or email.' : 'Patients appear here after they book a visit with you.'}
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Patient</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Age and sex</th>
                <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">Last visit</th>
                <th scope="col" className="w-10 px-4 py-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((patient) => {
                const name = `${patient.firstName || ''} ${patient.lastName || ''}`.trim() || 'Unnamed patient';
                const patientAge = age(patient.dateOfBirth);
                const details = [patientAge ? `${patientAge} years` : null, patient.gender].filter(Boolean).join(', ');
                return (
                  <tr key={patient.id} className="group relative transition-colors hover:bg-surface-muted/60">
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar name={name} size="sm" />
                        <div className="min-w-0">
                          <Link
                            to={`/doctor/patients/${patient.id}`}
                            className="font-semibold text-text-primary after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-primary"
                          >
                            {name}
                          </Link>
                          <p className="truncate text-xs text-text-muted">{patient.user?.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-text-secondary md:table-cell">{details || <span className="text-text-placeholder">Not given</span>}</td>
                    <td className="hidden px-4 py-3.5 text-text-secondary lg:table-cell">{fmtDate(patient.lastVisit) || <span className="text-text-placeholder">None yet</span>}</td>
                    <td className="px-4 py-3.5 text-text-placeholder">
                      <CaretRight size={16} aria-hidden="true" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
