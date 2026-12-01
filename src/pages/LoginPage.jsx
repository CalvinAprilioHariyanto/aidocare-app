import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { EnvelopeSimple, Stethoscope, User, WarningCircle, Info } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthPhotoPanel } from '../components/auth/AuthPhotoPanel';
import { QueueTicket } from '../components/auth/QueueTicket';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Checkbox';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import loginPhoto from '../assets/images/auth/login-doctor.jpg';

const demoAccounts = [
  { role: 'Patient', icon: User, email: 'sarah.wijaya@test.com', password: 'SarahTest123!' },
  { role: 'Doctor', icon: Stethoscope, email: 'doctor.one@example.test', password: 'DoctorTest123!' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError('Enter your email and password to log in.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const result = await login(email, password, rememberMe);
      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate(result.user.role === 'doctor' ? '/doctor' : '/patient', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  }

  function fillDemoAccount(account) {
    setFormData({ email: account.email, password: account.password });
    setError('');
  }

  return (
    <AuthLayout
      switchPrompt="New to Aido Care?"
      switchLabel="Create an account"
      switchTo="/register"
      visualPanel={(
        <AuthPhotoPanel
          image={loginPhoto}
          imageAlt="A smiling doctor in a white coat standing outside a clinic"
          imagePosition="50% 20%"
          title="Know your place in line before you leave home."
          description="Book a visit, follow your queue number live, and keep your records in one place."
          overlay={<QueueTicket />}
        />
      )}
    >
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-text-primary">
        Log in to Aido Care
      </h1>
      <p className="mt-2 text-[15px] text-text-muted">
        See your appointments, queue number, and medical records.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          icon={<EnvelopeSimple size={18} aria-hidden="true" />}
          value={formData.email}
          onChange={handleChange}
          required
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <div className="flex items-center justify-between gap-4">
          <Checkbox
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            label="Keep me logged in"
          />
          <button
            type="button"
            onClick={() => setNotice('Password reset isn’t available yet. Contact your clinic to reset it.')}
            className="shrink-0 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-error-light px-3.5 py-3 text-sm text-error">
            <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        {notice && !error && (
          <p role="status" className="flex items-start gap-2 rounded-xl bg-surface-mint px-3.5 py-3 text-sm text-primary-800">
            <Info size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
            {notice}
          </p>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Logging in' : 'Log in'}
        </Button>
      </form>

      <div className="mt-8 border-t border-border pt-6">
        <p className="text-sm text-text-muted">Trying the demo? Fill in a test account:</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demoAccounts.map((account) => {
            const Icon = account.icon;
            return (
              <button
                key={account.role}
                type="button"
                onClick={() => fillDemoAccount(account)}
                className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 text-left transition-colors hover:border-primary-300 hover:bg-surface-mint focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
                  <Icon size={16} weight="bold" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-text-primary">{account.role}</span>
                  <span className="block truncate text-xs text-text-muted">{account.email}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </AuthLayout>
  );
}
