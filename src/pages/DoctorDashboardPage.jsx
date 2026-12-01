import { useEffect, useMemo, useState } from 'react';
import { CalendarBlank, CaretDown, CheckCircle, Sparkle, UserMinus, WarningCircle } from '@phosphor-icons/react';
import { VisitBrief } from '../components/intake/VisitBrief';
import { useAuth } from '../context/AuthContext';
import { useAppointments } from '../context/AppointmentContext';
import { updateAppointment } from '../services/appointmentService';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';

function toLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function patientName(apt) {
  return [apt.patient?.firstName, apt.patient?.lastName].filter(Boolean).join(' ') || 'Patient';
}

function queueLabel(apt) {
  return apt.queueNumber != null ? String(apt.queueNumber).padStart(2, '0') : '—';
}

export function DoctorDashboardPage() {
  const { user } = useAuth();
  const { appointments, loading, error, reloadAppointments } = useAppointments();
  const [busyId, setBusyId] = useState(null);
  const [openBriefId, setOpenBriefId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    reloadAppointments();
  }, [reloadAppointments]);

  const todayIso = toLocalIso(new Date());

  const today = useMemo(
    () =>
      appointments
        .filter((a) => a.date === todayIso && a.status !== 'cancelled')
        .sort((a, b) => (a.queueNumber ?? 999) - (b.queueNumber ?? 999) || a.time.localeCompare(b.time)),
    [appointments, todayIso]
  );

  const comingUp = useMemo(() => {
    const end = new Date();
    end.setDate(end.getDate() + 7);
    const endIso = toLocalIso(end);
    const groups = new Map();
    appointments
      .filter((a) => a.date > todayIso && a.date <= endIso && a.status !== 'cancelled')
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
      .forEach((a) => {
        if (!groups.has(a.date)) groups.set(a.date, []);
        groups.get(a.date).push(a);
      });
    return [...groups.entries()];
  }, [appointments, todayIso]);

  const waiting = today.filter((a) => a.status === 'confirmed' || a.status === 'pending');
  const done = today.filter((a) => a.status === 'completed');
  const nextPatient = waiting[0];

  async function setStatus(apt, status) {
    setBusyId(apt.id);
    setActionError('');
    try {
      await updateAppointment(apt.id, { status });
      await reloadAppointments();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const summary = loading
    ? 'Loading today’s visits'
    : today.length === 0
      ? 'No visits booked for today.'
      : `${today.length} ${today.length === 1 ? 'visit' : 'visits'} today. ${waiting.length} still to see, ${done.length} done.`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={user?.lastName || user?.firstName ? `${getGreeting()}, dr. ${user.lastName || user.firstName}` : getGreeting()}
        description={`${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}. ${summary}`}
      />

      {(error || actionError) && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
          {actionError || `Visits didn’t load: ${error}`}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Today’s queue" description="In queue order. Mark each visit when it ends." bodyClassName="!px-0 !pb-2">
          {loading ? (
            <div className="flex flex-col gap-2 px-5 pb-4 sm:px-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
              ))}
            </div>
          ) : today.length === 0 ? (
            <EmptyState icon={CalendarBlank} title="A quiet day" description="Patients who book for today will appear here in queue order." />
          ) : (
            <ol className="divide-y divide-border">
              {today.map((apt) => {
                const isOpen = apt.status === 'confirmed' || apt.status === 'pending';
                const isNext = apt.id === nextPatient?.id;
                const brief = apt.intakeBrief;
                const briefOpen = openBriefId === apt.id;
                return (
                  <li key={apt.id} className={`px-5 py-4 sm:px-6 ${isNext ? 'bg-surface-mint/60' : ''}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <span
                        className={`w-10 shrink-0 text-2xl font-bold tabular-nums tracking-[-0.02em] ${isOpen ? 'text-primary' : 'text-text-placeholder'}`}
                        aria-label={`Queue ${queueLabel(apt)}`}
                      >
                        {queueLabel(apt)}
                      </span>
                      <Avatar name={patientName(apt)} />
                      <div className="min-w-0">
                        <p className={`truncate text-[15px] font-semibold ${isOpen ? 'text-text-primary' : 'text-text-muted'}`}>{patientName(apt)}</p>
                        <p className="truncate text-sm text-text-muted">
                          {apt.time}
                          {apt.consultationType ? `, ${apt.consultationType}` : ''}
                        </p>
                        {brief && (
                          <button
                            type="button"
                            onClick={() => setOpenBriefId(briefOpen ? null : apt.id)}
                            aria-expanded={briefOpen}
                            className={`mt-1 inline-flex max-w-full items-center gap-1.5 rounded-md text-left text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-primary ${brief.emergency ? 'text-red-700' : 'text-primary-800'}`}
                          >
                            {brief.emergency ? (
                              <WarningCircle size={15} weight="fill" className="shrink-0" aria-hidden="true" />
                            ) : (
                              <Sparkle size={15} className="shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">{brief.mainConcern}</span>
                            <CaretDown size={13} className={`shrink-0 transition-transform ${briefOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-14 sm:pl-0">
                      {isOpen ? (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setStatus(apt, 'NO_SHOW')} disabled={busyId === apt.id} title="Mark as no-show">
                            <UserMinus size={16} aria-hidden="true" />
                            No-show
                          </Button>
                          <Button size="sm" onClick={() => setStatus(apt, 'COMPLETED')} loading={busyId === apt.id}>
                            {busyId !== apt.id && <CheckCircle size={16} weight="bold" aria-hidden="true" />}
                            Done
                          </Button>
                        </>
                      ) : (
                        <StatusBadge status={apt.status} />
                      )}
                    </div>
                  </div>
                  {brief && briefOpen && (
                    <div className="mt-3 sm:pl-[104px]">
                      <VisitBrief brief={brief} allergies={apt.patient?.allergies || []} compact />
                    </div>
                  )}
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <section className="rounded-2xl bg-primary p-6 text-white" aria-label="Next patient">
            <p className="text-sm text-primary-100">Next patient</p>
            {nextPatient ? (
              <>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-xl font-semibold">{patientName(nextPatient)}</p>
                    <p className="text-sm text-primary-100">{nextPatient.time}</p>
                  </div>
                  <p className="text-5xl font-bold leading-none tracking-[-0.03em]">{queueLabel(nextPatient)}</p>
                </div>
                <p className="mt-4 border-t border-dashed border-white/30 pt-4 text-sm text-primary-100">
                  {waiting.length > 1 ? `${waiting.length - 1} more after this.` : 'Last patient of the day.'}
                </p>
              </>
            ) : (
              <p className="mt-2 text-[15px]">{today.length ? 'Everyone has been seen.' : 'No one is waiting.'}</p>
            )}
          </section>

          <Panel title="Coming up" description="The next 7 days.">
            {comingUp.length === 0 ? (
              <p className="text-sm text-text-muted">Nothing booked yet.</p>
            ) : (
              <div className="flex flex-col gap-5">
                {comingUp.map(([date, list]) => (
                  <div key={date}>
                    <p className="text-sm font-semibold text-text-primary">
                      {new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {list.map((apt) => (
                        <li key={apt.id} className="flex items-center gap-3 text-sm">
                          <span className="w-11 shrink-0 tabular-nums text-text-muted">{apt.time}</span>
                          <span className="truncate text-text-primary">{patientName(apt)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
