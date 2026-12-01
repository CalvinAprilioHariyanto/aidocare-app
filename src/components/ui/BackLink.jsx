import { Link } from 'react-router-dom';
import { CaretLeft } from '@phosphor-icons/react';

export function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="mb-3 inline-flex items-center gap-1 rounded-md text-sm font-medium text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      <CaretLeft size={16} weight="bold" aria-hidden="true" />
      {children}
    </Link>
  );
}
