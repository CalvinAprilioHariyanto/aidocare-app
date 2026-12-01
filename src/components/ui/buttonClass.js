const variants = {
  primary: 'bg-primary text-white hover:bg-primary-800 active:bg-primary-900',
  secondary: 'bg-surface-muted text-text-primary hover:bg-border',
  outline: 'border border-border bg-surface text-text-primary hover:border-primary-300 hover:text-primary',
  ghost: 'bg-transparent text-primary hover:bg-primary-50',
  danger: 'border border-red-200 bg-surface text-red-700 hover:bg-red-50',
};

const sizes = {
  sm: 'h-9 rounded-lg px-3.5 text-sm',
  md: 'h-11 rounded-xl px-5 text-sm',
  lg: 'h-12 rounded-xl px-6 text-[15px]',
};

/** Shared class string so links (<Link>) can look like buttons. */
export function buttonClass({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`;
}
