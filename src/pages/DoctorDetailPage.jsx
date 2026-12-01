import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarPlus, MapPin, Star, Stethoscope } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { Avatar } from '../components/ui/Avatar';
import { BackLink } from '../components/ui/BackLink';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';
import { getDoctor } from '../services/doctorService';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

function DetailItem({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="mt-0.5 text-[15px] font-medium text-text-primary">{value}</dd>
    </div>
  );
}

export function DoctorDetailPage() {
  const { doctorId } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getDoctor(doctorId)
      .then((data) => {
        if (active) setDoctor(data);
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
  }, [doctorId]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col gap-6" aria-label="Loading doctor profile">
          <div className="h-24 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
          <div className="h-64 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !doctor) {
    return (
      <DashboardLayout>
        <BackLink to="/patient/find-doctor">All doctors</BackLink>
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={Stethoscope}
            title="This doctor’s profile isn’t available"
            description={error || 'The link may be out of date.'}
            action={<Link to="/patient/find-doctor" className={buttonClass({ size: 'sm' })}>Browse doctors</Link>}
          />
        </div>
      </DashboardLayout>
    );
  }

  const fullName = `dr. ${doctor.firstName} ${doctor.lastName}`;
  const availability = doctor.availability || {};
  const bookPath = `/patient/appointments/book?doctor=${doctor.id}`;
  const fee = typeof doctor.consultationFee === 'number' ? `Rp${doctor.consultationFee.toLocaleString('id-ID')}` : null;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <div>
          <BackLink to="/patient/find-doctor">All doctors</BackLink>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <Avatar name={`${doctor.firstName} ${doctor.lastName}`} size="xl" />
              <div className="min-w-0">
                <PageHeader title={fullName} description={doctor.title || doctor.specialty} />
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
                  {typeof doctor.rating === 'number' && (
                    <span className="inline-flex items-center gap-1">
                      <Star size={16} weight="fill" className="text-amber-500" aria-hidden="true" />
                      <span className="font-semibold text-text-primary">{doctor.rating.toFixed(1)}</span>
                      {doctor.reviewCount ? <span className="text-text-muted">({doctor.reviewCount} reviews)</span> : null}
                    </span>
                  )}
                  {doctor.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={16} className="text-text-muted" aria-hidden="true" />
                      {doctor.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link to={bookPath} className={buttonClass({ size: 'lg', className: 'hidden sm:inline-flex' })}>
              <CalendarPlus size={18} weight="bold" aria-hidden="true" />
              Book a visit
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-6">
            {doctor.bio && (
              <Panel title="About">
                <p className="max-w-prose text-[15px] leading-relaxed text-text-secondary">{doctor.bio}</p>
              </Panel>
            )}

            <Panel title="Details">
              <dl className="grid gap-5 sm:grid-cols-2">
                <DetailItem label="Specialties" value={(doctor.specialties || [doctor.specialty]).filter(Boolean).join(', ')} />
                <DetailItem label="Years of practice" value={doctor.experience ? `${doctor.experience} years` : null} />
                <DetailItem label="Education" value={doctor.education} />
                <DetailItem label="Languages" value={doctor.languages?.join(', ')} />
                <DetailItem label="Consultation fee" value={fee} />
                <DetailItem label="License number" value={doctor.licenseNumber} />
              </dl>
            </Panel>
          </div>

          <Panel title="Weekly hours" description="Pick an exact time when you book." className="h-fit lg:sticky lg:top-10">
            <ul className="flex flex-col divide-y divide-border">
              {WEEK_ORDER.map((day) => {
                const slots = availability[day] || availability[String(day)] || [];
                return (
                  <li key={day} className="flex items-center justify-between py-2.5 text-sm">
                    <span className={slots.length ? 'font-medium text-text-primary' : 'text-text-muted'}>{DAY_NAMES[day]}</span>
                    <span className={slots.length ? 'tabular-nums text-text-secondary' : 'text-text-placeholder'}>
                      {slots.length ? `${slots[0]} to ${slots[slots.length - 1]}` : 'Closed'}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link to={bookPath} className={buttonClass({ size: 'lg', className: 'mt-5 w-full' })}>
              <CalendarPlus size={18} weight="bold" aria-hidden="true" />
              Book a visit
            </Link>
          </Panel>
        </div>
      </div>
    </DashboardLayout>
  );
}
