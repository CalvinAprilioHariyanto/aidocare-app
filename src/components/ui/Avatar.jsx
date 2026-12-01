/**
 * Initials avatar. Tone is derived from the name so the same person always gets the same color.
 */
const tones = [
  'bg-primary-100 text-primary-800',
  'bg-sky-100 text-sky-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-violet-100 text-violet-800',
  'bg-lime-100 text-lime-800',
];

const sizes = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

function getInitials(name = '') {
  const parts = String(name).replace(/^(dr\.?|drg\.?)\s+/i, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return `${parts[0][0] || ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

export function Avatar({ name, size = 'md', className = '' }) {
  const initials = getInitials(name);
  const tone = tones[[...String(name || '')].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tones.length];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size] || sizes.md} ${tone} ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
