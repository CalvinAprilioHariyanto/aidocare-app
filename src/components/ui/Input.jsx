import React from 'react';

export function Input({
  label,
  error,
  helperText,
  icon,
  rightElement,
  className = '',
  id,
  ...props
}) {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  const describedById = error || helperText ? `${inputId}-description` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <div className="group relative">
        {icon && (
          <div className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center text-text-placeholder transition-colors group-focus-within:text-primary">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedById}
          className={`
            h-12 w-full appearance-none rounded-xl border bg-surface px-3.5 text-[15px] text-text-primary
            placeholder:text-text-placeholder transition-[border-color,box-shadow] duration-150
            outline-none focus:border-primary focus:ring-4 focus:ring-primary/10
            disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-muted
            ${icon ? 'pl-11' : ''}
            ${rightElement ? 'pr-12' : ''}
            ${error
              ? 'border-error focus:border-error focus:ring-error/15'
              : 'border-border hover:border-slate-300'}
          `}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
            {rightElement}
          </div>
        )}
      </div>
      {(error || helperText) && (
        <p id={describedById} className={`text-xs ${error ? 'font-medium text-error' : 'text-text-muted'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
}
