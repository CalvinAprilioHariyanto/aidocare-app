import { Link, useLocation } from 'react-router-dom';
import { FileText, GearSix, Hourglass } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/buttonClass';

const pageInfo = {
  '/patient/records': {
    title: 'Medical records',
    description: 'Notes and results your doctors add after each visit.',
    icon: FileText,
    emptyTitle: 'Records aren’t available here yet',
    emptyBody: 'Your doctor can still see and add notes from your visits. They’ll appear on this page in a later update.',
  },
  '/patient/settings': {
    title: 'Settings',
    description: 'Account, password, and notification preferences.',
    icon: GearSix,
    emptyTitle: 'Settings are on the way',
    emptyBody: 'To change your account details for now, update your health profile.',
  },
};

export function PlaceholderPage() {
  const { pathname } = useLocation();
  const info = pageInfo[pathname] || {
    title: 'Not available yet',
    description: '',
    icon: Hourglass,
    emptyTitle: 'This page isn’t ready yet',
    emptyBody: 'Head back home to keep going.',
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <PageHeader title={info.title} description={info.description} />
        <div className="rounded-2xl border border-border bg-surface">
          <EmptyState
            icon={info.icon}
            title={info.emptyTitle}
            description={info.emptyBody}
            action={(
              <Link to={pathname === '/patient/settings' ? '/patient/health-profile' : '/patient'} className={buttonClass({ variant: 'outline', size: 'sm' })}>
                {pathname === '/patient/settings' ? 'Open health profile' : 'Back to home'}
              </Link>
            )}
            className="py-16"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
