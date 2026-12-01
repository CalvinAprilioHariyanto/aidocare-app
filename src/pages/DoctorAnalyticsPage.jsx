import { useEffect, useMemo } from 'react';
import { ChartBar } from '@phosphor-icons/react';
import { useAppointments } from '../context/AppointmentContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';

const WEEKS = 8;

function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d;
}

function StatTile({ label, value, note }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-text-muted">{label}</p>
      <p className="mt-1 text-[32px] font-semibold leading-tight tracking-[-0.02em] tabular-nums text-text-primary">{value}</p>
      {note && <p className="mt-1 text-sm text-text-muted">{note}</p>}
    </div>
  );
}

export function DoctorAnalyticsPage() {
  const { appointments, loading, reloadAppointments } = useAppointments();

  useEffect(() => {
    reloadAppointments();
  }, [reloadAppointments]);

  const stats = useMemo(() => {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonth = appointments.filter((a) => a.date?.startsWith(monthKey) && a.status !== 'cancelled');
    const finished = appointments.filter((a) => a.status === 'completed' || a.status === 'no_show');
    const noShows = appointments.filter((a) => a.status === 'no_show').length;
    const patients = new Set(appointments.map((a) => a.patientId)).size;

    const firstWeek = startOfWeek(now);
    firstWeek.setDate(firstWeek.getDate() - 7 * (WEEKS - 1));
    const weeks = Array.from({ length: WEEKS }, (_, i) => {
      const start = new Date(firstWeek);
      start.setDate(start.getDate() + i * 7);
      return { start, count: 0 };
    });
    appointments
      .filter((a) => a.status !== 'cancelled' && a.date)
      .forEach((a) => {
        const index = Math.floor((new Date(`${a.date}T00:00:00`) - firstWeek) / (7 * 86400000));
        if (index >= 0 && index < WEEKS) weeks[index].count += 1;
      });

    const order = ['completed', 'confirmed', 'pending', 'no_show', 'cancelled'];
    const counts = appointments.reduce((acc, a) => ({ ...acc, [a.status]: (acc[a.status] || 0) + 1 }), {});
    const byStatus = Object.entries(counts)
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => (order.indexOf(a.status) + 99) % 99 - (order.indexOf(b.status) + 99) % 99);

    return {
      thisMonth: thisMonth.length,
      patients,
      noShowRate: finished.length ? Math.round((noShows / finished.length) * 100) : null,
      weeks,
      maxWeek: Math.max(1, ...weeks.map((w) => w.count)),
      byStatus,
      total: appointments.length,
    };
  }, [appointments]);

  const monthName = new Date().toLocaleDateString('en-US', { month: 'long' });

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Analytics" description="Based on the visits booked with you in Aido Care." />

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
      ) : stats.total === 0 ? (
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState icon={ChartBar} title="Nothing to measure yet" description="Charts fill in once patients start booking visits with you." />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label={`Visits in ${monthName}`} value={stats.thisMonth} note="Excluding cancellations" />
            <StatTile label="Patients seen or booked" value={stats.patients} note="All time" />
            <StatTile
              label="No-show rate"
              value={stats.noShowRate == null ? '—' : `${stats.noShowRate}%`}
              note={stats.noShowRate == null ? 'No finished visits yet' : 'Of finished visits'}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Panel title="Visits per week" description={`Last ${WEEKS} weeks, excluding cancellations.`}>
              <div className="flex h-56 items-end gap-3 border-b border-border" aria-hidden="true">
                {stats.weeks.map((w) => (
                  <div key={w.start.toISOString()} className="group relative flex h-full flex-1 flex-col justify-end">
                    <span className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {w.count} {w.count === 1 ? 'visit' : 'visits'}
                    </span>
                    <div
                      className="mx-auto w-full max-w-[36px] rounded-t-[4px] bg-primary transition-colors group-hover:bg-primary-800"
                      style={{ height: `${(w.count / stats.maxWeek) * 100}%`, minHeight: w.count ? 4 : 0 }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-3 text-xs text-text-muted" aria-hidden="true">
                {stats.weeks.map((w) => (
                  <span key={w.start.toISOString()} className="flex-1 text-center tabular-nums">
                    {w.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                ))}
              </div>
              <table className="sr-only">
                <caption>Visits per week, starting Monday</caption>
                <thead>
                  <tr>
                    <th scope="col">Week of</th>
                    <th scope="col">Visits</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.weeks.map((w) => (
                    <tr key={w.start.toISOString()}>
                      <td>{w.start.toDateString()}</td>
                      <td>{w.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>

            <Panel title="Visit outcomes" description="All time." className="h-fit">
              <ul className="flex flex-col gap-3">
                {stats.byStatus.map(({ status, count }) => (
                  <li key={status} className="flex items-center justify-between gap-3">
                    <StatusBadge status={status} />
                    <span className="text-sm font-semibold tabular-nums text-text-primary">
                      {count}
                      <span className="ml-1.5 font-normal text-text-muted">({Math.round((count / stats.total) * 100)}%)</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
