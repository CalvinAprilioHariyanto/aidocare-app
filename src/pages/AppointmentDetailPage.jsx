import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarBlank, CalendarX, ClockClockwise, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Avatar } from '../components/ui/Avatar';
import { BackLink } from '../components/ui/BackLink';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';
import { useAppointments } from '../context/AppointmentContext';
import { getDoctor } from '../services/doctorService';
import { getDoctorName, getSpecialty } from '../utils/appointments';
import { VisitIntakeFlow } from '../components/intake/VisitIntakeFlow';
import { VisitBrief } from '../components/intake/VisitBrief';
import { VisitTicket } from '../components/tickets/VisitTicket';
import { TicketViewer } from '../components/tickets/TicketViewer';
import { useAuth } from '../context/AuthContext';
import { QrCode } from '@phosphor-icons/react';

function formatDate(dateStr) {
  if (!dateStr) return 'Not set';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function formatTime(time) {
  if (!time) return 'Not set';
  const [h, m] = time.split(':').map(Number);
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

function getAvailableDates(doctor, count = 14) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const availability = doctor?.availability || {};
  for (let i = 1; dates.length < count && i < 60; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay();
    if (availability[dayOfWeek]?.length > 0) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dates.push({ date: iso, dayOfWeek, label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) });
    }
  }
  return dates;
}

const optionClass = (active) =>
  `rounded-xl border text-center text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
    active ? 'border-primary bg-surface-mint text-primary-800 ring-1 ring-primary' : 'border-border bg-surface text-text-primary hover:border-primary-300'
  }`;

export function AppointmentDetailPage() {
  const { appointmentId } = useParams();
  const { appointments, loading, rescheduleAppointment, cancelAppointment, reloadAppointments } = useAppointments();

  const appointment = appointments.find((a) => a.id === appointmentId);

  const [doctor, setDoctor] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(null);
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showTicket, setShowTicket] = useState(() => new URLSearchParams(window.location.search).get('ticket') === '1');
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    if (appointment?.doctorId) {
      getDoctor(appointment.doctorId)
        .then((doc) => {
          if (active) setDoctor(doc);
        })
        .catch(() => {
          if (active) setDoctor(appointment.doctor || null);
        });
    }
    return () => {
      active = false;
    };
  }, [appointment?.doctorId, appointment?.doctor]);

  const availableDates = useMemo(() => (doctor ? getAvailableDates(doctor) : []), [doctor]);
  const rescheduleSlots = useMemo(() => {
    if (!doctor || !rescheduleDate) return [];
    return doctor.availability?.[rescheduleDate.dayOfWeek] || [];
  }, [doctor, rescheduleDate]);

  if (!appointment) {
    return (
      <DashboardLayout>
        <BackLink to="/patient/appointments">Appointments</BackLink>
        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" aria-label="Loading visit" />
        ) : (
          <div className="rounded-2xl border border-border bg-surface">
            <EmptyState
              icon={CalendarBlank}
              title="We couldn’t find this visit"
              description="It may have been removed, or the link is out of date."
              action={<Link to="/patient/appointments" className={buttonClass({ size: 'sm' })}>See all appointments</Link>}
            />
          </div>
        )}
      </DashboardLayout>
    );
  }

  const doctorName = getDoctorName(appointment);
  const specialty = getSpecialty(appointment);
  const location = appointment.location || doctor?.location || 'Aido Care Clinic';
  const queue = appointment.queueNumber != null ? String(appointment.queueNumber).padStart(2, '0') : null;
  const isActive = appointment.status === 'confirmed' || appointment.status === 'pending';

  async function handleCancel() {
    setActionLoading(true);
    setActionError('');
    try {
      await cancelAppointment(appointment.id);
      setShowCancelModal(false);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReschedule() {
    if (!rescheduleDate || !rescheduleTime) return;
    setActionLoading(true);
    setActionError('');
    try {
      await rescheduleAppointment(appointment.id, rescheduleDate.date, rescheduleTime);
      setShowRescheduleModal(false);
      setRescheduleDate(null);
      setRescheduleTime('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  const errorBox = actionError && (
    <p role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
      <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
      {actionError}
    </p>
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <PageHeader
          back={<BackLink to="/patient/appointments">Appointments</BackLink>}
          title={formatDate(appointment.date)}
          description={`${formatTime(appointment.time)} with ${doctorName}`}
          actions={<StatusBadge status={appointment.status} className="!text-sm !px-3 !py-1" />}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex flex-col gap-6">
          <Panel>
            <div className="flex items-center gap-4">
              <Avatar name={doctorName} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-text-primary">{doctorName}</p>
                <p className="truncate text-sm text-text-muted">{specialty}</p>
              </div>
            </div>

            <dl className="mt-6 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-text-muted">Date</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{formatDate(appointment.date)}</dd>
              </div>
              <div>
                <dt className="text-sm text-text-muted">Time</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-text-primary">{formatTime(appointment.time)}</dd>
              </div>
              <div>
                <dt className="text-sm text-text-muted">Visit type</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{appointment.consultationType || 'General consultation'}</dd>
              </div>
              <div>
                <dt className="text-sm text-text-muted">Location</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{location}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm text-text-muted">Booking reference</dt>
                <dd className="mt-0.5 truncate font-mono text-sm text-text-secondary">{appointment.id}</dd>
              </div>
            </dl>
          </Panel>
          {isActive ? (
            <VisitIntakeFlow appointmentId={appointment.id} existingBrief={appointment.intakeBrief} onSaved={() => reloadAppointments()} />
          ) : appointment.intakeBrief ? (
            <Panel title="What your doctor saw before the visit">
              <VisitBrief brief={appointment.intakeBrief} />
            </Panel>
          ) : null}
          </div>

          <div className="flex flex-col gap-6">
            <section className="rounded-2xl bg-primary p-6 text-white" aria-label="Queue number">
              <p className="text-sm text-primary-100">Queue number</p>
              <p className="mt-1 text-5xl font-bold leading-none tracking-[-0.03em]">{queue || '—'}</p>
              <p className="mt-3 text-sm text-primary-100">
                {queue ? 'Show this at the front desk when you arrive.' : 'You’ll get a number on the day of your visit.'}
              </p>
              {isActive && (
                <button
                  type="button"
                  onClick={() => setShowTicket(true)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-primary-800 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <QrCode size={18} weight="bold" aria-hidden="true" />
                  Show ticket
                </button>
              )}
            </section>

            {isActive && (
              <Panel title="Need a change?" description="Reschedule or cancel up to your visit time.">
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setActionError('');
                      setShowRescheduleModal(true);
                    }}
                  >
                    <ClockClockwise size={18} aria-hidden="true" />
                    Reschedule
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="md"
                    onClick={() => {
                      setActionError('');
                      setShowCancelModal(true);
                    }}
                  >
                    <CalendarX size={18} aria-hidden="true" />
                    Cancel visit
                  </Button>
                </div>
              </Panel>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={showCancelModal}
        onClose={() => !actionLoading && setShowCancelModal(false)}
        title="Cancel this visit?"
        description={`Your visit with ${doctorName} on ${formatDate(appointment.date)} at ${formatTime(appointment.time)} will be cancelled and your queue number released.`}
        footer={(
          <>
            <Button type="button" variant="outline" size="md" onClick={() => setShowCancelModal(false)} disabled={actionLoading}>
              Keep visit
            </Button>
            <Button type="button" size="md" className="!bg-red-600 hover:!bg-red-700" onClick={handleCancel} loading={actionLoading}>
              Cancel visit
            </Button>
          </>
        )}
      >
        {errorBox || <p className="text-sm text-text-muted">You can book a new time afterwards.</p>}
      </Modal>

      <Modal
        open={showRescheduleModal}
        onClose={() => !actionLoading && setShowRescheduleModal(false)}
        title="Pick a new time"
        description={`Open times with ${doctorName}.`}
        size="lg"
        footer={(
          <>
            <Button type="button" variant="outline" size="md" onClick={() => setShowRescheduleModal(false)} disabled={actionLoading}>
              Keep current time
            </Button>
            <Button type="button" size="md" onClick={handleReschedule} disabled={!rescheduleDate || !rescheduleTime} loading={actionLoading}>
              Move visit
            </Button>
          </>
        )}
      >
        {errorBox}
        <p className="text-sm font-medium text-text-primary">Day</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="New day">
          {availableDates.map((d) => (
            <button
              key={d.date}
              type="button"
              role="radio"
              aria-checked={rescheduleDate?.date === d.date}
              onClick={() => {
                setRescheduleDate(d);
                setRescheduleTime('');
              }}
              className={`${optionClass(rescheduleDate?.date === d.date)} h-11`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {rescheduleDate && (
          <>
            <p className="mt-5 text-sm font-medium text-text-primary">Time</p>
            {rescheduleSlots.length === 0 ? (
              <p className="mt-2 text-sm text-text-muted">No open times on this day.</p>
            ) : (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="New time">
                {rescheduleSlots.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={rescheduleTime === t}
                    onClick={() => setRescheduleTime(t)}
                    className={`${optionClass(rescheduleTime === t)} h-11 tabular-nums`}
                  >
                    {formatTime(t)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>
      <TicketViewer open={showTicket} onClose={() => setShowTicket(false)} title="Your queue ticket">
        <VisitTicket
          appointment={appointment}
          patientName={[user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Patient'}
          doctorName={doctorName}
          specialty={specialty}
        />
      </TicketViewer>
    </DashboardLayout>
  );
}
