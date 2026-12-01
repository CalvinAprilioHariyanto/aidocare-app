import { CircleNotch } from '@phosphor-icons/react';

import { buttonClass } from './buttonClass';

export function Button({
  children,
  variant = 'primary',
  size = 'lg',
  loading = false,
  className = '',
  disabled,
  ...props
}) {
  return (
    <button
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <CircleNotch size={18} weight="bold" className="motion-safe:animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
