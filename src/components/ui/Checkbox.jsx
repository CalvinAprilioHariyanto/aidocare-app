import React from 'react';
import { Check } from '@phosphor-icons/react';

export function Checkbox({
  label,
  checked,
  onChange,
  className = '',
  id,
  ...props
}) {
  const generatedId = React.useId();
  const checkboxId = id || generatedId;

  return (
    <div className={`flex items-start gap-2.5 ${className}`}>
      <div className="relative flex h-5 items-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[5px] border border-slate-300 bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
          {...props}
        />
        <Check
          size={12}
          weight="bold"
          className="pointer-events-none absolute left-[3px] hidden text-white peer-checked:block"
          aria-hidden="true"
        />
      </div>
      {label && (
        <label htmlFor={checkboxId} className="cursor-pointer text-sm leading-5 text-text-secondary">
          {label}
        </label>
      )}
    </div>
  );
}
