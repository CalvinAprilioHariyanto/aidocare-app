import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Stethoscope, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { Avatar } from '../components/ui/Avatar';
import { BackLink } from '../components/ui/BackLink';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';
import { consultationTypes } from '../data/consultationTypes';
import { getDoctor } from '../services/doctorService';
import { useAppointments } from '../context/AppointmentContext';
import { VisitIntakeFlow } from '../components/intake/VisitIntakeFlow';
import { ChatAttachCard } from '../components/intake/ChatAttachCard';
import { readChatHandoff } from '../utils/chatHandoff';

function formatLongDate(dateStr) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

function getAvailableDates(doctor, count = 14) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const availability = doctor.availability || {};
  for (let i = 1; dates.length < count && i < 60; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay();
    if (availability[dayOfWeek]?.length > 0) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dates.push({
        date: iso,
        dayOfWeek,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        day: d.getDate(),
        month: d.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
  }
  return dates;
}

function SectionTitle({ number, title, done }) {
  return (
    <h2 className="flex items-center gap-3 text-base font-semibold text-text-primary">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
          done ? 'bg-primary text-white' : 'border border-border text-text-muted'
        }`}
        aria-hidden="true"
      >
        {number}
      </span>
      {title}
    </h2>
  );
}

const optionClass = (active) =>
  `rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
    active ? 'border-primary bg-surface-mint text-primary-800 ring-1 ring-primary' : 'border-border bg-surface text-text-primary hover:border-primary-300'
  }`;

export function BookAppointmentPage() {
  const [params] = useSearchParams();
  const { bookAppointment } = useAppointments();

  const doctorId = params.get('doctor');
  const [doctor, setDoctor] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(Boolean(doctorId));

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedType, setSelectedType] = useState('general');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chatHandoff] = useState(() => readChatHandoff());

  useEffect(() => {
    let active = true;
    if (!doctorId) return;

    getDoctor(doctorId)
      .then((data) => {
        if (active) setDoctor(data);
      })
      .catch(() => {
        if (active) setDoctor(null);
      })
      .finally(() => {
        if (active) setLoadingDoctor(false);
      });

    return () => {
      active = false;
    };
  }, [doctorId]);

  const availableDates = useMemo(() => (doctor ? getAvailableDates(doctor) : []), [doctor]);

  const timeSlots = useMemo(() => {
    if (!doctor || !selectedDate) return [];
    return doctor.availability?.[selectedDate.dayOfWeek] || [];
  }, [doctor, selectedDate]);

  if (loadingDoctor) {
    return (
      <DashboardLayout>
        <div className="h-96 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" aria-label="Loading booking form" />
      </DashboardLayout>
    );
  }

  if (!doctor) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={Stethoscope}
            title="Choose a doctor first"
            description="Booking starts from a doctor’s profile."
            action={<Link to="/patient/find-doctor" className={buttonClass({ size: 'sm' })}>Find a doctor</Link>}
          />
        </div>
      </DashboardLayout>
    );
  }

  const doctorName = `dr. ${doctor.firstName} ${doctor.lastName}`;
  const typeLabel = consultationTypes.find((t) => t.id === selectedType)?.label;
  const fee = typeof doctor.consultationFee === 'number' ? `Rp${doctor.consultationFee.toLocaleString('id-ID')}` : null;
  const canConfirm = Boolean(selectedDate && selectedTime && selectedType);

  async function handleConfirm() {
    if (isSubmitting || !canConfirm) return;
    setIsSubmitting(true);
    setError('');

    try {
      const apt = await bookAppointment({
        doctorId: doctor.id,
        doctorName,
        specialty: doctor.specialty,
        date: selectedDate.date,
        time: selectedTime,
        consultationType: typeLabel,
        location: doctor.location,
      });
      setConfirmedAppointment(apt);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmedAppointment) {
    const queue = confirmedAppointment.queueNumber != null ? String(confirmedAppointment.queueNumber).padStart(2, '0') : null;
    return (
      <DashboardLayout>
        <div className="mx-auto flex max-w-lg flex-col items-center py-6 text-center sm:py-12">
          <CheckCircle size={56} weight="fill" className="text-primary" aria-hidden="true" />
          <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.02em] text-text-primary">You’re booked</h1>
          <p className="mt-1.5 text-[15px] text-text-muted">We’ve saved this visit to your appointments.</p>

          <div className="mt-8 w-full overflow-hidden rounded-2xl border border-border bg-surface text-left">
            <div className="flex items-center gap-3 p-5">
              <Avatar name={`${doctor.firstName} ${doctor.lastName}`} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-text-primary">{doctorName}</p>
                <p className="truncate text-sm text-text-muted">{doctor.specialty}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 border-t border-dashed border-border p-5 text-sm">
              <div>
                <dt className="text-text-muted">Date</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{formatLongDate(selectedDate.date)}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Time</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{formatTime(selectedTime)}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Visit type</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{typeLabel}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Queue number</dt>
                <dd className="mt-0.5 font-semibold text-primary">{queue || 'Given on the day'}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 w-full">
            {chatHandoff ? (
              <ChatAttachCard appointmentId={confirmedAppointment.id} handoff={chatHandoff} />
            ) : (
              <VisitIntakeFlow appointmentId={confirmedAppointment.id} />
            )}
          </div>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
            <Link to={`/patient/appointments/${confirmedAppointment.id}`} className={buttonClass({ size: 'lg', className: 'flex-1' })}>
              View visit
            </Link>
            <Link to="/patient" className={buttonClass({ variant: 'outline', size: 'lg', className: 'flex-1' })}>
              Back to home
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <PageHeader
          back={<BackLink to={`/patient/doctors/${doctor.id}`}>{doctorName}</BackLink>}
          title="Book a visit"
          description="Choose a day, a time, and how you’d like to meet."
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-6">
            <Panel>
              <SectionTitle number={1} title="Day" done={Boolean(selectedDate)} />
              {availableDates.length === 0 ? (
                <p className="mt-4 text-sm text-text-muted">This doctor has no open days in the next few weeks.</p>
              ) : (
                <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]" role="radiogroup" aria-label="Choose a day">
                  {availableDates.map((d) => {
                    const active = selectedDate?.date === d.date;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setSelectedDate(d);
                          setSelectedTime('');
                        }}
                        className={`${optionClass(active)} flex w-[68px] shrink-0 flex-col items-center py-3`}
                      >
                        <span className="text-xs font-medium opacity-80">{d.weekday}</span>
                        <span className="mt-0.5 text-xl font-semibold tabular-nums">{d.day}</span>
                        <span className="text-xs opacity-80">{d.month}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </Panel>

            <Panel>
              <SectionTitle number={2} title="Time" done={Boolean(selectedTime)} />
              {!selectedDate ? (
                <p className="mt-4 text-sm text-text-muted">Pick a day to see open times.</p>
              ) : (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={`Times on ${formatLongDate(selectedDate.date)}`}>
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      role="radio"
                      aria-checked={selectedTime === time}
                      onClick={() => setSelectedTime(time)}
                      className={`${optionClass(selectedTime === time)} h-11 text-center text-sm font-semibold tabular-nums`}
                    >
                      {formatTime(time)}
                    </button>
                  ))}
                </div>
              )}
            </Panel>

            <Panel>
              <SectionTitle number={3} title="Visit type" done={Boolean(selectedType)} />
              <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Visit type">
                {consultationTypes.map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedType === ct.id}
                    onClick={() => setSelectedType(ct.id)}
                    className={`${optionClass(selectedType === ct.id)} p-4 text-left`}
                  >
                    <span className="block text-sm font-semibold">{ct.label}</span>
                    <span className="mt-1 block text-xs text-text-muted">{ct.description}</span>
                  </button>
                ))}
              </div>
            </Panel>
          </div>

          <Panel title="Summary" className="h-fit lg:sticky lg:top-10">
            <div className="flex items-center gap-3">
              <Avatar name={`${doctor.firstName} ${doctor.lastName}`} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">{doctorName}</p>
                <p className="truncate text-sm text-text-muted">{doctor.specialty}</p>
              </div>
            </div>

            <dl className="mt-5 flex flex-col gap-3 border-t border-border pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">Day</dt>
                <dd className="text-right font-medium text-text-primary">{selectedDate ? formatLongDate(selectedDate.date) : 'Not chosen'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">Time</dt>
                <dd className="font-medium text-text-primary">{selectedTime ? formatTime(selectedTime) : 'Not chosen'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">Visit type</dt>
                <dd className="text-right font-medium text-text-primary">{typeLabel}</dd>
              </div>
              {doctor.location && (
                <div className="flex justify-between gap-4">
                  <dt className="text-text-muted">Location</dt>
                  <dd className="text-right font-medium text-text-primary">{doctor.location}</dd>
                </div>
              )}
              {fee && (
                <div className="flex justify-between gap-4 border-t border-border pt-3">
                  <dt className="text-text-muted">Consultation fee</dt>
                  <dd className="font-semibold text-text-primary">{fee}</dd>
                </div>
              )}
            </dl>

            {error && (
              <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
                <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            <Button type="button" className="mt-5 w-full" onClick={handleConfirm} disabled={!canConfirm} loading={isSubmitting}>
              {isSubmitting ? 'Booking' : 'Confirm booking'}
            </Button>
            {!canConfirm && <p className="mt-2 text-center text-xs text-text-muted">Choose a day and time to continue.</p>}
          </Panel>
        </div>
      </div>
    </DashboardLayout>
  );
}
