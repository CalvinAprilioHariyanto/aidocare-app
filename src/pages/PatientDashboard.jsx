import { Link } from 'react-router-dom';
import {
  CaretRight,
  CalendarPlus,
  ChatCircleDots,
  FileText,
  HeartStraight,
  MagnifyingGlass,
  CalendarBlank,
} from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { useAppointments } from '../context/AppointmentContext';
import { getProfileCompletion } from '../data/dashboardData';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { NextVisitTicket } from '../components/dashboard/NextVisitTicket';
import { getDoctorName, getSpecialty } from '../utils/appointments';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';
import { buttonClass } from '../components/ui/buttonClass';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const shortcuts = [
  { label: 'Ask Aido', description: 'Not sure who to see? Describe how you feel', to: '/patient/assistant', icon: ChatCircleDots },
  { label: 'Find a doctor', description: 'Search by name or specialty', to: '/patient/find-doctor', icon: MagnifyingGlass },
  { label: 'Medical records', description: 'Notes and results from your visits', to: '/patient/records', icon: FileText },
  { label: 'Health profile', description: 'Allergies, blood type, and contacts', to: '/patient/health-profile', icon: HeartStraight },
];

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function PatientDashboard() {
  const { user } = useAuth();
  const { appointments, getUpcoming, loading } = useAppointments();
  const nextVisit = getUpcoming()[0];
  const { percent, missing } = getProfileCompletion(user);

  const recentVisits = [...appointments]
    .filter((apt) => apt.id !== nextVisit?.id)
    .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`))
    .slice(0, 4);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <PageHeader
          title={`${getGreeting()}, ${user?.firstName || 'there'}`}
          description={today}
          actions={(
            <Link to="/patient/find-doctor" className={buttonClass()}>
              <CalendarPlus size={18} weight="bold" aria-hidden="true" />
              Book a visit
            </Link>
          )}
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          {loading ? (
            <div className="h-[220px] animate-pulse rounded-2xl bg-primary-50 motion-reduce:animate-none" aria-label="Loading your next visit" />
          ) : nextVisit ? (
            <NextVisitTicket appointment={nextVisit} />
          ) : (
            <Panel className="flex items-center">
              <EmptyState
                icon={CalendarBlank}
                title="No visits booked"
                description="Find a doctor and pick a time. Your queue number will show up here."
                action={<Link to="/patient/find-doctor" className={buttonClass({ size: 'sm' })}>Find a doctor</Link>}
              />
            </Panel>
          )}

          {percent < 100 ? (
            <Panel title="Finish your health profile" description="Doctors see this before your visit.">
              <div className="flex items-center gap-3">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completion"
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-semibold tabular-nums text-text-primary">{percent}%</span>
              </div>
              {missing.length > 0 && (
                <p className="mt-3 text-sm text-text-muted">
                  Still missing: {missing.slice(0, 3).join(', ').toLowerCase()}
                  {missing.length > 3 ? `, and ${missing.length - 3} more` : ''}.
                </p>
              )}
              <Link to="/patient/health-profile" className={buttonClass({ variant: 'outline', size: 'sm', className: 'mt-5 w-full' })}>
                Complete profile
              </Link>
            </Panel>
          ) : (
            <Panel title="Health profile" description="Your profile is complete.">
              <Link to="/patient/health-profile" className={buttonClass({ variant: 'outline', size: 'sm', className: 'w-full' })}>
                Review profile
              </Link>
            </Panel>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Panel
            title={nextVisit ? 'Other visits' : 'Your visits'}
            action={(
              <Link to="/patient/appointments" className="text-sm font-medium text-primary hover:underline">
                See all
              </Link>
            )}
            bodyClassName="!px-0 !pb-2"
          >
            {recentVisits.length === 0 ? (
              <p className="px-5 pb-4 text-sm text-text-muted sm:px-6">
                {nextVisit ? 'No other visits yet.' : 'Visits you book will be listed here.'}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {recentVisits.map((apt) => (
                  <li key={apt.id}>
                    <Link
                      to={`/patient/appointments/${apt.id}`}
                      className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-muted/60 sm:px-6"
                    >
                      <Avatar name={getDoctorName(apt)} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-text-primary">{getDoctorName(apt)}</p>
                        <p className="truncate text-sm text-text-muted">
                          {getSpecialty(apt)}, {formatShortDate(apt.date)} at {apt.time}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Shortcuts" bodyClassName="!px-3 !pb-3">
            <ul className="flex flex-col">
              {shortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-surface-muted/60"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-mint text-primary">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-text-primary">{item.label}</span>
                        <span className="block truncate text-xs text-text-muted">{item.description}</span>
                      </span>
                      <CaretRight size={16} className="text-text-placeholder transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </DashboardLayout>
  );
}
