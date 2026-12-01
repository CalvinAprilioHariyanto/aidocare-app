import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarBlank, CalendarPlus, CaretRight, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';
import { useAppointments } from '../context/AppointmentContext';
import { getDoctorName, getSpecialty } from '../utils/appointments';

const tabs = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
];

const emptyCopy = {
  upcoming: { title: 'Nothing booked yet', description: 'Find a doctor and choose a time that works for you.' },
  past: { title: 'No past visits', description: 'Visits move here after they’re done.' },
  cancelled: { title: 'No cancelled visits', description: 'Visits you cancel will be listed here.' },
};

function isUpcoming(apt) {
  if (['cancelled', 'completed', 'no_show'].includes(apt.status)) return false;
  return new Date(`${apt.date}T${apt.time || '23:59'}`) >= new Date();
}

function DateLeaf({ dateStr }) {
  const d = new Date(`${dateStr}T00:00:00`);
  return (
    <div className="flex w-14 shrink-0 flex-col items-center rounded-xl border border-border py-2" aria-hidden="true">
      <span className="text-xs font-medium text-text-muted">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
      <span className="text-xl font-semibold leading-tight tabular-nums text-text-primary">{d.getDate()}</span>
    </div>
  );
}

export function AppointmentsPage() {
  const { appointments, loading, error } = useAppointments();
  const [tab, setTab] = useState('upcoming');

  const groups = useMemo(() => {
    const byDateAsc = (a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
    return {
      upcoming: appointments.filter(isUpcoming).sort(byDateAsc),
      past: appointments.filter((a) => a.status !== 'cancelled' && !isUpcoming(a)).sort((a, b) => byDateAsc(b, a)),
      cancelled: appointments.filter((a) => a.status === 'cancelled').sort((a, b) => byDateAsc(b, a)),
    };
  }, [appointments]);

  const list = groups[tab];

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Appointments"
          description="Your booked, past, and cancelled visits."
          actions={(
            <Link to="/patient/find-doctor" className={buttonClass()}>
              <CalendarPlus size={18} weight="bold" aria-hidden="true" />
              Book a visit
            </Link>
          )}
        />

        <div className="flex gap-6 border-b border-border" role="tablist" aria-label="Appointment groups">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                tab === t.id ? 'border-primary text-primary-800' : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${tab === t.id ? 'bg-surface-mint text-primary-800' : 'bg-surface-muted text-text-muted'}`}>
                {groups[t.id].length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col gap-3" aria-label="Loading appointments">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            <WarningCircle size={20} weight="fill" className="shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Your appointments didn’t load.</p>
              <p className="mt-0.5">{error} Refresh the page to try again.</p>
            </div>
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface">
            <EmptyState
              icon={CalendarBlank}
              title={emptyCopy[tab].title}
              description={emptyCopy[tab].description}
              action={tab === 'upcoming' ? <Link to="/patient/find-doctor" className={buttonClass({ size: 'sm' })}>Find a doctor</Link> : null}
            />
          </div>
        ) : (
          <ul className="overflow-hidden rounded-2xl border border-border bg-surface">
            {list.map((apt, index) => (
              <li key={apt.id} className={index > 0 ? 'border-t border-border' : ''}>
                <Link
                  to={`/patient/appointments/${apt.id}`}
                  className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-surface-muted/60 sm:px-5"
                >
                  <DateLeaf dateStr={apt.date} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-text-primary">{getDoctorName(apt)}</p>
                    <p className="truncate text-sm text-text-muted">
                      {getSpecialty(apt)}, {apt.time}
                      {apt.queueNumber != null && tab === 'upcoming' ? `, queue ${String(apt.queueNumber).padStart(2, '0')}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} className="hidden sm:inline-flex" />
                  <CaretRight size={18} className="shrink-0 text-text-placeholder" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
}
