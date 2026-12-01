import { useEffect, useMemo } from 'react';
import { Bell, CalendarCheck, CalendarX } from '@phosphor-icons/react';
import { useAppointments } from '../context/AppointmentContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

function patientName(apt) {
  return [apt.patient?.firstName, apt.patient?.lastName].filter(Boolean).join(' ') || 'A patient';
}

function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function visitWhen(apt) {
  return `${new Date(`${apt.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${apt.time}`;
}

/**
 * Activity feed built from real booking events (new bookings and cancellations).
 */
export function DoctorNotificationsPage() {
  const { appointments, loading, reloadAppointments } = useAppointments();

  useEffect(() => {
    reloadAppointments();
  }, [reloadAppointments]);

  const events = useMemo(() => {
    const list = [];
    appointments.forEach((apt) => {
      if (apt.createdAt) list.push({ id: `${apt.id}-booked`, type: 'booked', at: apt.createdAt, apt });
      if (apt.cancelledAt) list.push({ id: `${apt.id}-cancelled`, type: 'cancelled', at: apt.cancelledAt, apt });
    });
    return list.sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 50);
  }, [appointments]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Notifications" description="New bookings and cancellations, newest first." />

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState icon={Bell} title="You’re all caught up" description="You’ll see a note here when a patient books or cancels." />
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-surface">
          {events.map((event, index) => {
            const booked = event.type === 'booked';
            const Icon = booked ? CalendarCheck : CalendarX;
            return (
              <li key={event.id} className={`flex items-start gap-4 px-5 py-4 sm:px-6 ${index > 0 ? 'border-t border-border' : ''}`}>
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${booked ? 'bg-surface-mint text-primary' : 'bg-red-50 text-red-700'}`}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-text-primary">
                    <span className="font-semibold">{patientName(event.apt)}</span> {booked ? 'booked a visit' : 'cancelled a visit'}
                  </p>
                  <p className="mt-0.5 text-sm text-text-muted">{visitWhen(event.apt)}</p>
                </div>
                <time dateTime={event.at} className="shrink-0 text-xs text-text-muted">
                  {relativeTime(event.at)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
