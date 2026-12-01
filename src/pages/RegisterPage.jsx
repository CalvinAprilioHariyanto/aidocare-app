import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Circle, EnvelopeSimple, Phone, WarningCircle } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthPhotoPanel } from '../components/auth/AuthPhotoPanel';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Checkbox';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import registerPhoto from '../assets/images/auth/register-consult.jpg';

// Mirrors the backend rules in aido-care-backend/src/authService.js
const passwordRules = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'An uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'A lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'A number', test: (value) => /[0-9]/.test(value) },
];

const bookingSteps = [
  'Choose a specialist that fits your symptoms',
  'Pick a time that works for you',
  'Get your queue number before you arrive',
];

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordChecks = passwordRules.map((rule) => ({ ...rule, met: rule.test(formData.password) }));
  const passwordIsValid = passwordChecks.every((rule) => rule.met);
  const confirmMismatch = formData.confirmPassword.length > 0 && formData.confirmPassword !== formData.password;

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValue = name === 'phone' ? value.replace(/\D/g, '').slice(0, 15) : value;
    setFormData((current) => ({ ...current, [name]: nextValue }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError('');

    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      setError('Fill in your name and email to continue.');
      return;
    }

    const phone = formData.phone;
    if (!/^\d{7,15}$/.test(phone)) {
      setError('Enter a phone number using 7 to 15 digits.');
      return;
    }

    if (!passwordIsValid) {
      setError('Your password doesn’t meet all the requirements yet.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('The two passwords don’t match.');
      return;
    }

    if (!acceptedTerms) {
      setError('Agree to the Terms of Use and Privacy Policy to create your account.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({ ...formData, phone });
    if (!result.success) {
      if (result.registrationComplete) {
        navigate('/login', { replace: true, state: { notice: result.message } });
        return;
      }
      setError(result.message);
      setIsSubmitting(false);
      return;
    }

    navigate('/register-health-profile', { replace: true });
  }

  return (
    <AuthLayout
      switchPrompt="Already have an account?"
      switchLabel="Log in"
      switchTo="/login"
      visualPanel={(
        <AuthPhotoPanel
          image={registerPhoto}
          imageAlt="A doctor listening to a patient during a consultation"
          imagePosition="30% 50%"
          title="Your next visit, without the waiting room guesswork."
        >
          <ol className="flex max-w-md flex-col gap-3">
            {bookingSteps.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-[15px] text-white/90">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/30 text-xs font-semibold text-white">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </AuthPhotoPanel>
      )}
    >
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-text-primary">
        Create your account
      </h1>
      <p className="mt-2 text-[15px] text-text-muted">
        It takes a minute. You’ll add your health details next.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label="First name"
            name="firstName"
            autoComplete="given-name"
            placeholder="Sarah"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <Input
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            placeholder="Wijaya"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>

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
        <Input
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="numeric"
          maxLength={15}
          placeholder="081234567890"
          helperText="Digits only. Your clinic uses this to contact you about visits."
          icon={<Phone size={18} aria-hidden="true" />}
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <div>
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            aria-describedby="password-rules"
            required
          />
          <ul id="password-rules" className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5" aria-label="Password requirements">
            {passwordChecks.map((rule) => (
              <li
                key={rule.label}
                className={`flex items-center gap-1.5 text-xs transition-colors ${rule.met ? 'text-primary-700' : 'text-text-muted'}`}
              >
                {rule.met
                  ? <Check size={14} weight="bold" aria-hidden="true" />
                  : <Circle size={14} aria-hidden="true" />}
                {rule.label}
                <span className="sr-only">{rule.met ? '(done)' : '(missing)'}</span>
              </li>
            ))}
          </ul>
        </div>

        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Type it again"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={confirmMismatch ? 'Passwords don’t match yet.' : undefined}
          required
        />

        <Checkbox
          checked={acceptedTerms}
          onChange={(event) => setAcceptedTerms(event.target.checked)}
          label={(
            <>
              I agree to the <span className="font-medium text-text-primary">Terms of Use</span> and{' '}
              <span className="font-medium text-text-primary">Privacy Policy</span>, including how my health data is handled.
            </>
          )}
        />

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-error-light px-3.5 py-3 text-sm text-error">
            <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Creating your account' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
