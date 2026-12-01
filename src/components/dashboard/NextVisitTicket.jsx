import { Link } from 'react-router-dom';
import { CalendarBlank, Clock, MapPin, QrCode } from '@phosphor-icons/react';
import { StatusBadge } from '../ui/StatusBadge';
import { buttonClass } from '../ui/buttonClass';

import { formatVisitDate, getDoctorName, getSpecialty } from '../../utils/appointments';

/**
 * The patient's next visit, drawn as a clinic queue ticket (the product's signature element).
 * Left: visit details. Right stub: the queue number.
 */
export function NextVisitTicket({ appointment }) {
  const queue = appointment.queueNumber != null ? String(appointment.queueNumber).padStart(2, '0') : null;

  return (
    <article className="visit-ticket flex flex-col overflow-hidden rounded-2xl bg-primary text-white sm:flex-row">
      <div className="flex-1 p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-primary-100">Your next visit</p>
          <StatusBadge status={appointment.status} className="!bg-white/15 !text-white [&>span]:!bg-white" />
        </div>
        <h2 className="mt-3 text-2xl font-semibold tracking-[-0.01em]">{getDoctorName(appointment)}</h2>
        <p className="text-[15px] text-primary-100">{getSpecialty(appointment)}</p>

        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Date</dt>
            <CalendarBlank size={18} className="text-primary-200" aria-hidden="true" />
            <dd>{formatVisitDate(appointment.date)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Time</dt>
            <Clock size={18} className="text-primary-200" aria-hidden="true" />
            <dd>{appointment.time}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Location</dt>
            <MapPin size={18} className="text-primary-200" aria-hidden="true" />
            <dd>{appointment.location || 'Aido Care Clinic'}</dd>
          </div>
        </dl>

        <Link
          to={`/patient/appointments/${appointment.id}`}
          className={buttonClass({ variant: 'secondary', size: 'sm', className: 'mt-6 !bg-white !text-primary-800 hover:!bg-primary-50' })}
        >
          View visit details
        </Link>
        <Link
          to={`/patient/appointments/${appointment.id}?ticket=1`}
          className={buttonClass({ variant: 'ghost', size: 'sm', className: 'ml-2 mt-6 !text-white hover:!bg-white/10' })}
        >
          <QrCode size={16} weight="bold" aria-hidden="true" />
          Show ticket
        </Link>
      </div>

      {/* Stub, separated by a perforation */}
      <div className="relative flex items-center justify-between gap-4 border-t border-dashed border-white/30 px-6 py-5 sm:w-48 sm:flex-col sm:items-start sm:justify-center sm:border-l sm:border-t-0 sm:px-7">
        <div>
          <p className="text-sm text-primary-100">Queue number</p>
          <p className="mt-1 text-5xl font-bold leading-none tracking-[-0.03em]">{queue || '—'}</p>
        </div>
        <p className="max-w-[10rem] text-xs text-primary-100 sm:mt-3">
          {queue ? 'Show this at the front desk when you arrive.' : 'Assigned on the day of your visit.'}
        </p>
      </div>
    </article>
  );
}
