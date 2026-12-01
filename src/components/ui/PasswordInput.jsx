import { useState } from 'react';
import { Eye, EyeSlash, LockSimple } from '@phosphor-icons/react';
import { Input } from './Input';

export function PasswordInput({ className = '', ...props }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Input
      type={showPassword ? 'text' : 'password'}
      className={className}
      icon={<LockSimple size={18} aria-hidden="true" />}
      rightElement={(
        <button
          type="button"
          onClick={() => setShowPassword((current) => !current)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
        >
          {showPassword ? <EyeSlash size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      )}
      {...props}
    />
  );
}
