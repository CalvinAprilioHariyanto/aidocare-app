import { useState, useEffect, useMemo } from 'react';
import { CalendarBlank, WarningCircle } from '@phosphor-icons/react';
import { getDoctorSchedules } from '../services/doctorService';
import { listAppointments } from '../services/appointmentService';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';

const WEEK = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

function titleCase(day) {
  return day.charAt(0) + day.slice(1).toLowerCase();
}

function toLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function patientName(apt) {
  return [apt.patient?.firstName, apt.patient?.lastName].filter(Boolean).join(' ') || 'Patient';
}

export function DoctorSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState('upcoming');

  useEffect(() => {
    let active = true;
    Promise.all([getDoctorSchedules().catch(() => []), listAppointments()])
      .then(([schedData, aptData]) => {
        if (active) {
          setSchedules(schedData || []);
          setAppointments(aptData || []);
        }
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

  const todayIso = toLocalIso(new Date());

  const grouped = useMemo(() => {
    const list = appointments
      .filter((a) => (view === 'upcoming' ? a.date >= todayIso : a.date < todayIso))
      .sort((a, b) => {
        const cmp = `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
        return view === 'upcoming' ? cmp : -cmp;
      });
    const map = new Map();
    list.forEach((a) => {
      if (!map.has(a.date)) map.set(a.date, []);
      map.get(a.date).push(a);
    });
    return [...map.entries()];
  }, [appointments, view, todayIso]);

  const hoursByDay = useMemo(() => {
    const map = {};
    schedules.forEach((s) => {
      const key = String(s.dayOfWeek).toUpperCase();
      (map[key] ||= []).push(s);
    });
    return map;
  }, [schedules]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Schedule" description="Your weekly hours and every booked visit." />

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
          The schedule didn’t load: {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel
          title="Bookings"
          action={(
            <div className="flex rounded-lg bg-surface-muted p-1" role="tablist" aria-label="Booking range">
              {[
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={view === t.id}
                  onClick={() => setView(t.id)}
                  className={`h-8 rounded-md px-3 text-sm font-medium transition-colors ${view === t.id ? 'bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          bodyClassName="!px-0"
        >
          {loading ? (
            <div className="flex flex-col gap-2 px-5 sm:px-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
              ))}
            </div>
          ) : grouped.length === 0 ? (
            <EmptyState
              icon={CalendarBlank}
              title={view === 'upcoming' ? 'No upcoming bookings' : 'No past visits yet'}
              description={view === 'upcoming' ? 'New bookings from patients will show up here.' : 'Finished visits are listed here.'}
            />
          ) : (
            <div className="flex flex-col gap-6">
              {grouped.map(([date, list]) => (
                <section key={date} aria-label={date}>
                  <h3 className="px-5 text-sm font-semibold text-text-primary sm:px-6">
                    {date === todayIso ? 'Today, ' : ''}
                    {new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    <span className="ml-2 font-normal text-text-muted">{list.length} {list.length === 1 ? 'visit' : 'visits'}</span>
                  </h3>
                  <ul className="mt-2 divide-y divide-border border-y border-border">
                    {list.map((apt) => (
                      <li key={apt.id} className="flex items-center gap-4 px-5 py-3 sm:px-6">
                        <span className="w-12 shrink-0 text-sm font-semibold tabular-nums text-text-primary">{apt.time}</span>
                        <Avatar name={patientName(apt)} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-text-primary">{patientName(apt)}</p>
                          <p className="truncate text-xs text-text-muted">
                            {apt.queueNumber != null ? `Queue ${String(apt.queueNumber).padStart(2, '0')}` : 'No queue number yet'}
                            {apt.consultationType ? `, ${apt.consultationType}` : ''}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Weekly hours" description="From your clinic profile." className="h-fit">
          {loading ? (
            <div className="h-48 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
          ) : (
            <ul className="divide-y divide-border">
              {WEEK.map((day) => {
                const slots = (hoursByDay[day] || []).filter((s) => s.isActive !== false);
                return (
                  <li key={day} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                    <span className={slots.length ? 'font-medium text-text-primary' : 'text-text-muted'}>{titleCase(day)}</span>
                    <span className={`text-right tabular-nums ${slots.length ? 'text-text-secondary' : 'text-text-placeholder'}`}>
                      {slots.length ? slots.map((s) => `${s.startTime} to ${s.endTime}`).join(', ') : 'Off'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
