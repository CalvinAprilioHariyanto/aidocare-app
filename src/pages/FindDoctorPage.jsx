import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MagnifyingGlass, Star, Stethoscope, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';
import { listDoctors } from '../services/doctorService';

function formatFee(fee) {
  return typeof fee === 'number' ? `Rp${fee.toLocaleString('id-ID')}` : null;
}

function DoctorCard({ doc }) {
  const fullName = `dr. ${doc.firstName} ${doc.lastName}`.trim();
  const fee = formatFee(doc.consultationFee);

  return (
    <Link
      to={`/patient/doctors/${doc.id}`}
      className="group flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="flex items-start gap-3.5">
        <Avatar name={`${doc.firstName} ${doc.lastName}`} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-text-primary group-hover:text-primary-800">{fullName}</p>
          <p className="truncate text-sm text-text-muted">{doc.specialty}</p>
          {typeof doc.rating === 'number' && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-sm text-text-secondary">
              <Star size={14} weight="fill" className="text-amber-500" aria-hidden="true" />
              <span className="font-semibold text-text-primary">{doc.rating.toFixed(1)}</span>
              {doc.reviewCount ? <span className="text-text-muted">({doc.reviewCount} reviews)</span> : null}
            </p>
          )}
        </div>
      </div>

      {doc.bio && <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">{doc.bio}</p>}

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4 [margin-top:max(1rem,auto)]">
        <div className="text-sm">
          {fee && <p className="font-semibold text-text-primary">{fee}</p>}
          {doc.experience ? <p className="text-text-muted">{doc.experience} years of practice</p> : null}
        </div>
        <span className="text-sm font-semibold text-primary group-hover:underline">See availability</span>
      </div>
    </Link>
  );
}

export function FindDoctorPage() {
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [params] = useSearchParams();
  const fromChat = params.get('from') === 'chat';
  const [selectedSpecialty, setSelectedSpecialty] = useState(params.get('specialty') || '');

  useEffect(() => {
    let active = true;
    listDoctors()
      .then((data) => {
        if (active) setDoctorsList(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const specialties = useMemo(() => {
    const set = new Set();
    doctorsList.forEach((d) => {
      if (d.specialty) set.add(d.specialty);
      if (Array.isArray(d.specialties)) d.specialties.forEach((s) => set.add(s));
    });
    return Array.from(set).sort();
  }, [doctorsList]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return doctorsList.filter((doc) => {
      const matchesSearch =
        !query ||
        `${doc.firstName} ${doc.lastName}`.toLowerCase().includes(query) ||
        doc.specialty?.toLowerCase().includes(query) ||
        doc.specialties?.some((s) => s.toLowerCase().includes(query));
      const matchesSpecialty =
        !selectedSpecialty || doc.specialty === selectedSpecialty || doc.specialties?.includes(selectedSpecialty);
      return matchesSearch && matchesSpecialty;
    });
  }, [doctorsList, search, selectedSpecialty]);

  const chipClass = (active) =>
    `h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
      active ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-text-secondary hover:border-primary-300 hover:text-text-primary'
    }`;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <PageHeader title="Find a doctor" description="Pick a doctor to see their open times and book a visit." />
        {fromChat && (
          <p className="rounded-xl bg-surface-mint px-4 py-3 text-sm text-primary-800">
            Showing {selectedSpecialty || 'all'} doctors based on your chat with Aido. After you book, you can send your doctor a summary of the chat.
          </p>
        )}

        <div className="flex flex-col gap-4">
          <div className="relative max-w-xl">
            <MagnifyingGlass size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-placeholder" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search doctors"
              placeholder="Search by name or specialty"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-4 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>

          {specialties.length > 0 && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filter by specialty">
              <button type="button" className={chipClass(!selectedSpecialty)} aria-pressed={!selectedSpecialty} onClick={() => setSelectedSpecialty('')}>
                All specialties
              </button>
              {specialties.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={chipClass(selectedSpecialty === s)}
                  aria-pressed={selectedSpecialty === s}
                  onClick={() => setSelectedSpecialty(selectedSpecialty === s ? '' : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading doctors">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[210px] animate-pulse rounded-2xl border border-border bg-surface motion-reduce:animate-none" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            <WarningCircle size={20} weight="fill" className="shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">The doctor list didn’t load.</p>
              <p className="mt-0.5">{error} Refresh the page to try again.</p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface">
            <EmptyState
              icon={Stethoscope}
              title="No doctors match"
              description="Try another name, or clear the specialty filter."
            />
          </div>
        ) : (
          <>
            <p className="text-sm text-text-muted" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'doctor' : 'doctors'}
              {selectedSpecialty ? ` in ${selectedSpecialty}` : ''}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((doc) => (
                <DoctorCard key={doc.id} doc={doc} />
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
