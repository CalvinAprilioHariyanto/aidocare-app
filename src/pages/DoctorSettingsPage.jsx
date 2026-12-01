import { useState, useEffect } from 'react';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { getDoctorAccount, updateDoctorAccount } from '../services/doctorService';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';

export function DoctorSettingsPage() {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', specialty: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    getDoctorAccount()
      .then((doctor) => {
        if (active && doctor) {
          setFormData({
            firstName: doctor.firstName || '',
            lastName: doctor.lastName || '',
            specialty: doctor.specialty || '',
            bio: doctor.bio || '',
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    try {
      const updated = await updateDoctorAccount(formData);
      setFormData({
        firstName: updated.firstName || '',
        lastName: updated.lastName || '',
        specialty: updated.specialty || '',
        bio: updated.bio || '',
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Your changes weren’t saved.');
    } finally {
      setSubmitting(false);
    }
  }

  const fullName = `${formData.firstName} ${formData.lastName}`.trim();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Settings" description="How you appear to patients in Find a doctor." />

      <Panel title="Public profile" className="max-w-3xl">
        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <Avatar name={fullName || 'Doctor'} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-text-primary">{fullName ? `dr. ${fullName}` : 'Your name'}</p>
                <p className="truncate text-sm text-text-muted">{formData.specialty || 'Add your specialty'}</p>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
                <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="flex items-center gap-2 rounded-xl bg-surface-mint px-3.5 py-3 text-sm font-medium text-primary-800">
                <CheckCircle size={18} weight="fill" aria-hidden="true" />
                Profile saved. Patients will see the new details right away.
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="First name" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="Rina" />
              <Input label="Last name" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Hartono" />
              <div className="sm:col-span-2">
                <Input label="Specialty" name="specialty" value={formData.specialty} onChange={handleChange} placeholder="General practice" />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label htmlFor="doctor-bio" className="text-sm font-medium text-text-primary">
                  About you
                </label>
                <textarea
                  id="doctor-bio"
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Your focus areas, approach to care, and languages you speak"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
                <p className="text-xs text-text-muted">Shown on your profile when patients look for a doctor.</p>
              </div>
            </div>

            <div className="flex justify-end border-t border-border pt-5">
              <Button type="submit" size="md" loading={submitting}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </Panel>
    </div>
  );
}
