import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Plus, Trash } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { getPatientProfile, updatePatientProfile } from '../services/patientService';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const genders = ['Female', 'Male'];

const emptyProfile = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  bloodType: '',
  height: '',
  weight: '',
  allergies: '',
  medicalConditions: '',
  currentMedications: '',
  previousSurgeries: '',
  otherMedicalInfo: '',
  emergencyContacts: [{ name: '', relationship: '', phone: '' }],
};

const sections = [
  { id: 'personal', title: 'About you', description: 'Used to identify you at the clinic.' },
  { id: 'health', title: 'Health basics', description: 'Helps your doctor prepare before you arrive.' },
  { id: 'history', title: 'Medical history', description: 'Anything a new doctor should know.' },
  { id: 'emergency', title: 'Emergency contact', description: 'Who we call if something happens during a visit.' },
];

const PROFILE_STORAGE_KEY = 'aido_patient_profile';

function FieldLabel({ htmlFor, children, hint }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium text-text-primary">
      {children}
      {hint && <span className="ml-1 font-normal text-text-muted">{hint}</span>}
    </label>
  );
}

function ChoiceGroup({ label, options, value, onChange, name }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-text-primary">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value === option;
          return (
            <label
              key={option}
              className={`flex h-10 min-w-[3.25rem] cursor-pointer items-center justify-center rounded-xl border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                active ? 'border-primary bg-surface-mint text-primary-800 ring-1 ring-primary' : 'border-border bg-surface text-text-primary hover:border-primary-300'
              }`}
            >
              <input type="radio" name={name} value={option} checked={active} onChange={() => onChange(option)} className="sr-only" />
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const textareaClass =
  'w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10';

export function HealthProfilePage({ registrationMode = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `${PROFILE_STORAGE_KEY}:${user?.email || 'patient'}`;

  const [profile, setProfile] = useState(() => {
    const initialProfile = {
      ...emptyProfile,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    };
    try {
      const savedProfile = localStorage.getItem(storageKey);
      return savedProfile ? { ...initialProfile, ...JSON.parse(savedProfile) } : initialProfile;
    } catch {
      return initialProfile;
    }
  });
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    let active = true;
    getPatientProfile()
      .then((serverProfile) => {
        if (active && serverProfile) {
          setProfile((current) => ({
            ...current,
            firstName: serverProfile.firstName || current.firstName,
            lastName: serverProfile.lastName || current.lastName,
            phone: serverProfile.phone || current.phone,
            dateOfBirth: serverProfile.dateOfBirth ? String(serverProfile.dateOfBirth).slice(0, 10) : current.dateOfBirth,
            gender: serverProfile.gender || current.gender,
            allergies: Array.isArray(serverProfile.allergies)
              ? serverProfile.allergies.join(', ')
              : serverProfile.allergies || current.allergies,
          }));
        }
      })
      .catch(() => {
        // Keep the locally saved copy if the server profile is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  function update(name, value) {
    setProfile((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  function handleChange(event) {
    update(event.target.name, event.target.value);
  }

  function handleEmergencyChange(index, field, value) {
    setProfile((current) => ({
      ...current,
      emergencyContacts: current.emergencyContacts.map((contact, i) => (i === index ? { ...contact, [field]: value } : contact)),
    }));
    setSaved(false);
  }

  function addEmergencyContact() {
    setProfile((current) => ({
      ...current,
      emergencyContacts: [...current.emergencyContacts, { name: '', relationship: '', phone: '' }],
    }));
  }

  function removeEmergencyContact(index) {
    setProfile((current) => ({
      ...current,
      emergencyContacts:
        current.emergencyContacts.length === 1
          ? [{ name: '', relationship: '', phone: '' }]
          : current.emergencyContacts.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    const profileToSave = {
      ...profile,
      emergencyContacts: profile.emergencyContacts.filter((c) => c.name || c.relationship || c.phone),
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(profileToSave));
    } catch {
      // Local storage is a convenience copy only.
    }

    try {
      await updatePatientProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        dateOfBirth: profile.dateOfBirth || undefined,
        gender: profile.gender || undefined,
        allergies: profile.allergies || undefined,
      });
    } catch (error) {
      console.error('Failed to sync profile with server:', error);
    }

    setIsSaving(false);
    setSaved(true);
    if (registrationMode) navigate('/patient', { replace: true });
  }

  function handleFillLater() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save profile', error);
    }
    navigate('/patient', { replace: true });
  }

  const showSection = (index) => !registrationMode || activeStep === index;

  const sectionBodies = [
    <div key="personal" className="grid gap-5 md:grid-cols-2">
      <Input label="First name" name="firstName" value={profile.firstName} onChange={handleChange} autoComplete="given-name" />
      <Input label="Last name" name="lastName" value={profile.lastName} onChange={handleChange} autoComplete="family-name" />
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="dateOfBirth">Date of birth</FieldLabel>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          value={profile.dateOfBirth}
          onChange={handleChange}
          className="h-12 w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-text-primary outline-none transition hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>
      <Input label="Phone number" name="phone" type="tel" value={profile.phone} onChange={handleChange} autoComplete="tel" />
      <div className="md:col-span-2">
        <ChoiceGroup label="Sex" name="gender" options={genders} value={profile.gender} onChange={(value) => update('gender', value)} />
      </div>
    </div>,

    <div key="health" className="grid gap-5 md:grid-cols-2">
      <div className="md:col-span-2">
        <ChoiceGroup label="Blood type" name="bloodType" options={bloodTypes} value={profile.bloodType} onChange={(value) => update('bloodType', value)} />
      </div>
      <Input label="Height" name="height" value={profile.height} onChange={handleChange} placeholder="170 cm" inputMode="decimal" />
      <Input label="Weight" name="weight" value={profile.weight} onChange={handleChange} placeholder="62 kg" inputMode="decimal" />
      <div className="md:col-span-2">
        <Input
          label="Allergies"
          name="allergies"
          value={profile.allergies}
          onChange={handleChange}
          placeholder="Peanuts, penicillin"
          helperText="Separate with commas. Write “None” if you have no known allergies."
        />
      </div>
      <div className="md:col-span-2">
        <Input label="Ongoing conditions" name="medicalConditions" value={profile.medicalConditions} onChange={handleChange} placeholder="Asthma, type 2 diabetes" />
      </div>
    </div>,

    <div key="history" className="grid gap-5">
      <Input label="Current medications" name="currentMedications" value={profile.currentMedications} onChange={handleChange} placeholder="Metformin 500 mg, vitamin D" />
      <Input label="Past surgeries" name="previousSurgeries" value={profile.previousSurgeries} onChange={handleChange} placeholder="Appendectomy (2017)" />
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="otherMedicalInfo" hint="(optional)">Anything else</FieldLabel>
        <textarea
          id="otherMedicalInfo"
          name="otherMedicalInfo"
          value={profile.otherMedicalInfo}
          onChange={handleChange}
          rows={4}
          className={textareaClass}
          placeholder="Family history, preferences, or anything your doctor should know"
        />
      </div>
    </div>,

    <div key="emergency" className="flex flex-col gap-4">
      {profile.emergencyContacts.map((contact, index) => (
        <div key={index} className="rounded-xl border border-border p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-text-primary">Contact {index + 1}</p>
            {profile.emergencyContacts.length > 1 && (
              <button
                type="button"
                onClick={() => removeEmergencyContact(index)}
                className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-red-700 hover:underline"
              >
                <Trash size={16} aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Input label="Name" value={contact.name} onChange={(e) => handleEmergencyChange(index, 'name', e.target.value)} placeholder="Rina Wijaya" />
            <Input label="Relationship" value={contact.relationship} onChange={(e) => handleEmergencyChange(index, 'relationship', e.target.value)} placeholder="Mother" />
            <Input label="Phone" type="tel" value={contact.phone} onChange={(e) => handleEmergencyChange(index, 'phone', e.target.value)} placeholder="0812 3456 7891" />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addEmergencyContact}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm font-semibold text-primary hover:border-primary-300 hover:bg-surface-mint"
      >
        <Plus size={16} weight="bold" aria-hidden="true" />
        Add another contact
      </button>
    </div>,
  ];

  // ---- Onboarding (right after registration): one section at a time ----
  if (registrationMode) {
    const step = sections[activeStep];
    const isLast = activeStep === sections.length - 1;
    return (
      <div className="min-h-screen bg-background">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-5 sm:px-8">
          <Logo />
          <button type="button" onClick={handleFillLater} className="rounded-md text-sm font-semibold text-primary hover:underline">
            Skip for now
          </button>
        </header>

        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
          <ol className="mb-8 flex gap-2" aria-label="Profile setup progress">
            {sections.map((s, i) => (
              <li key={s.id} className="flex-1">
                <span className={`block h-1.5 rounded-full ${i <= activeStep ? 'bg-primary' : 'bg-border'}`} />
                <span className="sr-only">{`${s.title}${i < activeStep ? ' (done)' : i === activeStep ? ' (current)' : ''}`}</span>
              </li>
            ))}
          </ol>

          <p className="text-sm font-medium text-text-muted">Step {activeStep + 1} of {sections.length}</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.02em] text-text-primary">{step.title}</h1>
          <p className="mt-1.5 text-[15px] text-text-muted">{step.description}</p>

          <div className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">{sectionBodies[activeStep]}</div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button type="button" variant="outline" size="md" onClick={() => setActiveStep((s) => Math.max(0, s - 1))} className={activeStep === 0 ? 'invisible' : ''}>
              Back
            </Button>
            {isLast ? (
              <Button type="submit" size="md" loading={isSaving}>
                Save and continue
              </Button>
            ) : (
              <Button type="button" size="md" onClick={() => setActiveStep((s) => s + 1)}>
                Next
              </Button>
            )}
          </div>
          <p className="mt-6 text-center text-sm text-text-muted">You can change any of this later from Health profile.</p>
        </form>
      </div>
    );
  }

  // ---- Regular profile page inside the app ----
  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <PageHeader
          title="Health profile"
          description="Your doctor sees this before each visit. Keep it up to date."
          actions={(
            <Button type="submit" size="md" loading={isSaving}>
              Save changes
            </Button>
          )}
        />

        {saved && (
          <p role="status" className="flex items-center gap-2 rounded-xl bg-surface-mint px-4 py-3 text-sm font-medium text-primary-800">
            <CheckCircle size={18} weight="fill" aria-hidden="true" />
            Profile saved.
          </p>
        )}

        <div className="flex flex-col gap-6">
          {sections.map((section, index) =>
            showSection(index) ? (
              <Panel key={section.id} title={section.title} description={section.description}>
                {sectionBodies[index]}
              </Panel>
            ) : null
          )}
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="md" loading={isSaving}>
            Save changes
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
