import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getPatient,
  listMedicalRecords,
  getMedicalRecord,
  createMedicalRecord,
  updateMedicalRecord,
  archiveMedicalRecord,
  listPrescriptions,
  createPrescription,
  updatePrescription,
  discontinuePrescription,
} from '../services/doctorService';
import { toast } from '../components/ui/Toast';
import { Archive, CalendarBlank, CaretLeft, Check, CircleNotch, ClipboardText, PencilSimple, Pill, Plus, StopCircle, User, WarningCircle, X } from '@phosphor-icons/react';
import { Avatar } from '../components/ui/Avatar';
import { BackLink } from '../components/ui/BackLink';
import { buttonClass } from '../components/ui/buttonClass';

/* ─────────────────────────────────────────────────────────────
   ICONS
───────────────────────────────────────────────────────────── */
const icons = {
  back: <CaretLeft size={16} weight="bold" aria-hidden="true" />,
  user: <User size={20} aria-hidden="true" />,
  calendar: <CalendarBlank size={20} aria-hidden="true" />,
  clipboard: <ClipboardText size={20} aria-hidden="true" />,
  pill: <Pill size={20} aria-hidden="true" />,
  plus: <Plus size={16} weight="bold" aria-hidden="true" />,
  edit: <PencilSimple size={16} aria-hidden="true" />,
  archive: <Archive size={16} aria-hidden="true" />,
  stop: <StopCircle size={16} aria-hidden="true" />,
  x: <X size={18} aria-hidden="true" />,
  spinner: <CircleNotch size={20} weight="bold" className="motion-safe:animate-spin" aria-hidden="true" />,
  check: <Check size={16} weight="bold" aria-hidden="true" />,
};

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */
function age(dob) {
  if (!dob) return '—';
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}


/* ─────────────────────────────────────────────────────────────
   STATUS BADGE
───────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const map = {
    ACTIVE: 'bg-green-50 text-green-700 border-green-200',
    ARCHIVED: 'bg-slate-50 text-slate-500 border-slate-200',
    DISCONTINUED: 'bg-red-50 text-red-700 border-red-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200',
    COMPLETED: 'bg-blue-50 text-blue-700 border-blue-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    CONFIRMED: 'bg-green-50 text-green-700 border-green-200',
    NO_SHOW: 'bg-slate-50 text-slate-500 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[status] || map.PENDING}`}>
      {status ? status.charAt(0) + status.slice(1).toLowerCase().replace('_', '-') : ''}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   FORM FIELD
───────────────────────────────────────────────────────────── */
function Field({ label, required, children, error }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-text-primary">
        {label}{required && <span className="ml-0.5 text-error">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </div>
  );
}

function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text-primary placeholder:text-text-placeholder focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition ${className}`}
      {...props}
    />
  );
}

function Textarea({ className = '', rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text-primary placeholder:text-text-placeholder focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 resize-none transition ${className}`}
      {...props}
    />
  );
}

/* ─────────────────────────────────────────────────────────────
   MODAL WRAPPER
───────────────────────────────────────────────────────────── */
function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className={`relative w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto rounded-2xl bg-surface shadow-xl`}>
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-text-muted hover:bg-surface-muted hover:text-text-primary transition">
            {icons.x}
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MEDICAL RECORD FORM
───────────────────────────────────────────────────────────── */
function MedicalRecordForm({ initial = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    symptoms: initial.symptoms || '',
    diagnosis: initial.diagnosis || '',
    treatment: initial.treatment || '',
    content: initial.content || '',
    notes: initial.notes || '',
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  function validate() {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.content.trim()) errs.content = 'Consultation summary is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Record Title" required error={errors.title}>
        <Input value={form.title} onChange={set('title')} placeholder="e.g. General Consultation — Sep 2026" />
      </Field>
      <Field label="Symptoms / Chief Complaint">
        <Textarea value={form.symptoms} onChange={set('symptoms')} placeholder="Describe the patient's reported symptoms…" />
      </Field>
      <Field label="Diagnosis">
        <Textarea value={form.diagnosis} onChange={set('diagnosis')} placeholder="Clinical diagnosis…" />
      </Field>
      <Field label="Treatment Plan">
        <Textarea value={form.treatment} onChange={set('treatment')} placeholder="Prescribed treatment, procedures, referrals…" />
      </Field>
      <Field label="Consultation Summary" required error={errors.content}>
        <Textarea rows={4} value={form.content} onChange={set('content')} placeholder="Overall consultation notes…" />
      </Field>
      <Field label="Additional Notes">
        <Textarea value={form.notes} onChange={set('notes')} placeholder="Follow-up instructions, warnings, etc." />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? icons.spinner : icons.check}
          {loading ? 'Saving…' : 'Save Record'}
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────
   PRESCRIPTION FORM
───────────────────────────────────────────────────────────── */
function PrescriptionForm({ initial = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    medication: initial.medication || '',
    dosage: initial.dosage || '',
    frequency: initial.frequency || '',
    duration: initial.duration || '',
    instructions: initial.instructions || '',
    notes: initial.notes || '',
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  function validate() {
    const errs = {};
    if (!form.medication.trim()) errs.medication = 'Medication is required.';
    if (!form.dosage.trim()) errs.dosage = 'Dosage is required.';
    if (!form.frequency.trim()) errs.frequency = 'Frequency is required.';
    if (!form.duration.trim()) errs.duration = 'Duration is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Medication" required error={errors.medication}>
        <Input value={form.medication} onChange={set('medication')} placeholder="e.g. Cetirizine 10 mg" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Dosage" required error={errors.dosage}>
          <Input value={form.dosage} onChange={set('dosage')} placeholder="e.g. 1 tablet" />
        </Field>
        <Field label="Frequency" required error={errors.frequency}>
          <Input value={form.frequency} onChange={set('frequency')} placeholder="e.g. Once daily" />
        </Field>
      </div>
      <Field label="Duration" required error={errors.duration}>
        <Input value={form.duration} onChange={set('duration')} placeholder="e.g. 7 days" />
      </Field>
      <Field label="Instructions">
        <Textarea value={form.instructions} onChange={set('instructions')} placeholder="e.g. Take after meals" />
      </Field>
      <Field label="Notes">
        <Textarea value={form.notes} onChange={set('notes')} placeholder="Additional notes for the pharmacist or patient…" />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? icons.spinner : icons.check}
          {loading ? 'Saving…' : 'Save Prescription'}
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────────────
   MEDICAL RECORDS TAB
───────────────────────────────────────────────────────────── */
function MedicalRecordsTab({ patientId, patientName }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit' | 'view'
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listMedicalRecords(patientId, { includeArchived: showArchived });
      setRecords(data.records || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [patientId, showArchived]);

  useEffect(() => {
    let active = true;
    listMedicalRecords(patientId, { includeArchived: showArchived })
      .then(data => { if (active) setRecords(data.records || []); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patientId, showArchived]);

  async function handleCreate(form) {
    setSubmitting(true);
    try {
      await createMedicalRecord(patientId, form);
      toast('Medical record created successfully.', 'success');
      setModal(null);
      load();
    } catch (e) {
      toast(e.message || 'Unable to save medical record. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(form) {
    setSubmitting(true);
    try {
      await updateMedicalRecord(patientId, selected.id, form);
      toast('Medical record updated successfully.', 'success');
      setModal(null);
      setSelected(null);
      load();
    } catch (e) {
      toast(e.message || 'Unable to update medical record. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleArchive(record) {
    if (!window.confirm(`Archive this record: "${record.title}"? It will no longer appear as active.`)) return;
    try {
      await archiveMedicalRecord(patientId, record.id);
      toast('Medical record archived.', 'success');
      load();
    } catch (e) {
      toast(e.message || 'Unable to archive record.', 'error');
    }
  }

  async function handleViewDetail(record) {
    try {
      const data = await getMedicalRecord(patientId, record.id);
      setSelected(data.record);
      setModal('view');
    } catch (e) {
      toast(e.message || 'Unable to load record.', 'error');
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Medical Records</h2>
          <p className="text-sm text-text-secondary">{records.length} record{records.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={e => setShowArchived(e.target.checked)}
              className="accent-primary"
            />
            Show archived
          </label>
          <button
            onClick={() => setModal('create')}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"
          >
            {icons.plus} New Record
          </button>
        </div>
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-16 text-primary">
          {icons.spinner}
          <span className="ml-2 text-sm text-text-muted">Loading records…</span>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button onClick={load} className="mt-3 text-sm font-semibold text-primary hover:underline">Retry</button>
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-text-muted">
            {icons.clipboard}
          </div>
          <p className="text-sm font-semibold text-text-primary">No medical records found</p>
          <p className="mt-1 text-xs text-text-muted">Create the first record for {patientName}</p>
          <button
            onClick={() => setModal('create')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"
          >
            {icons.plus} Create Record
          </button>
        </div>
      )}

      {/* Records List */}
      {!loading && !error && records.length > 0 && (
        <div className="space-y-3">
          {records.map(rec => (
            <div key={rec.id} className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary-200">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-base font-semibold text-text-primary">{rec.title}</h3>
                    <StatusBadge status={rec.status} />
                  </div>
                  {rec.diagnosis && (
                    <p className="text-sm text-text-secondary mt-1">
                      <span className="font-medium text-text-muted">Diagnosis: </span>{rec.diagnosis}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-text-muted">
                    <span>{fmtDate(rec.createdAt)}</span>
                    {rec.prescriptions?.length > 0 && (
                      <span className="text-primary font-medium">{rec.prescriptions.length} prescription{rec.prescriptions.length !== 1 ? 's' : ''}</span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => handleViewDetail(rec)}
                    className="rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                  >
                    View
                  </button>
                  {rec.status === 'ACTIVE' && (
                    <>
                      <button
                        onClick={() => { setSelected(rec); setModal('edit'); }}
                        className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary-100"
                      >
                        {icons.edit}
                      </button>
                      <button
                        onClick={() => handleArchive(rec)}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                        title="Archive"
                      >
                        {icons.archive}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal title="New Medical Record" onClose={() => setModal(null)} wide>
          <MedicalRecordForm onSubmit={handleCreate} loading={submitting} />
        </Modal>
      )}

      {/* Edit Modal */}
      {modal === 'edit' && selected && (
        <Modal title="Edit Medical Record" onClose={() => { setModal(null); setSelected(null); }} wide>
          <MedicalRecordForm initial={selected} onSubmit={handleUpdate} loading={submitting} />
        </Modal>
      )}

      {/* View Modal */}
      {modal === 'view' && selected && (
        <Modal title="Medical Record Detail" onClose={() => { setModal(null); setSelected(null); }} wide>
          <RecordDetailView record={selected} onClose={() => { setModal(null); setSelected(null); }} />
        </Modal>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   RECORD DETAIL VIEW (inside modal)
───────────────────────────────────────────────────────────── */
function RecordDetailView({ record }) {
  const sections = [
    { label: 'Symptoms / Chief Complaint', value: record.symptoms },
    { label: 'Diagnosis', value: record.diagnosis },
    { label: 'Treatment Plan', value: record.treatment },
    { label: 'Consultation Summary', value: record.content },
    { label: 'Additional Notes', value: record.notes },
  ].filter(s => s.value);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-xl font-semibold text-text-primary">{record.title}</h3>
        <StatusBadge status={record.status} />
      </div>
      <p className="text-sm text-text-muted">{fmtDate(record.createdAt)}</p>

      {sections.map(s => (
        <div key={s.label} className="rounded-xl border border-border bg-surface-muted/50 p-4">
          <p className="mb-1 text-xs font-semibold text-text-muted">{s.label}</p>
          <p className="text-sm text-text-primary whitespace-pre-wrap">{s.value}</p>
        </div>
      ))}

      {record.prescriptions?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-text-muted">Prescriptions ({record.prescriptions.length})</p>
          <div className="space-y-2">
            {record.prescriptions.map(p => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-border bg-surface p-3">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{p.medication}</p>
                  <p className="text-xs text-text-muted">{[p.dosage, p.frequency, p.duration].filter(Boolean).join(', ')}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {record.prescriptions?.length === 0 && (
        <p className="text-sm text-text-muted italic">No prescriptions attached to this record.</p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   PRESCRIPTIONS TAB
───────────────────────────────────────────────────────────── */
function PrescriptionsTab({ patientId, patientName }) {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit'
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listPrescriptions(patientId);
      setPrescriptions(data.prescriptions || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    let active = true;
    listPrescriptions(patientId)
      .then(data => { if (active) setPrescriptions(data.prescriptions || []); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patientId]);

  async function handleCreate(form) {
    setSubmitting(true);
    try {
      await createPrescription(patientId, form);
      toast('Prescription created successfully.', 'success');
      setModal(null);
      load();
    } catch (e) {
      toast(e.message || 'Unable to save prescription. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(form) {
    setSubmitting(true);
    try {
      await updatePrescription(patientId, selected.id, form);
      toast('Prescription updated successfully.', 'success');
      setModal(null);
      setSelected(null);
      load();
    } catch (e) {
      toast(e.message || 'Unable to update prescription. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDiscontinue(rx) {
    if (!window.confirm(`Discontinue "${rx.medication}"? This cannot be undone.`)) return;
    try {
      await discontinuePrescription(patientId, rx.id);
      toast('Prescription discontinued.', 'success');
      load();
    } catch (e) {
      toast(e.message || 'Unable to discontinue prescription.', 'error');
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Prescriptions</h2>
          <p className="text-sm text-text-secondary">{prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setModal('create')}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"
        >
          {icons.plus} New Prescription
        </button>
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-16 text-primary">
          {icons.spinner}
          <span className="ml-2 text-sm text-text-muted">Loading prescriptions…</span>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button onClick={load} className="mt-3 text-sm font-semibold text-primary hover:underline">Retry</button>
        </div>
      )}

      {!loading && !error && prescriptions.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-text-muted">
            {icons.pill}
          </div>
          <p className="text-sm font-semibold text-text-primary">No prescriptions found</p>
          <p className="mt-1 text-xs text-text-muted">Issue the first prescription for {patientName}</p>
          <button
            onClick={() => setModal('create')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"
          >
            {icons.plus} Issue Prescription
          </button>
        </div>
      )}

      {/* Prescriptions List */}
      {!loading && !error && prescriptions.length > 0 && (
        <div className="space-y-3">
          {prescriptions.map(rx => (
            <div key={rx.id} className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary-200">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="text-base font-semibold text-text-primary">{rx.medication}</h3>
                    <StatusBadge status={rx.status} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-surface-muted px-3 py-2">
                      <p className="font-semibold text-text-muted mb-0.5">Dosage</p>
                      <p className="font-medium text-text-primary">{rx.dosage}</p>
                    </div>
                    <div className="rounded-lg bg-surface-muted px-3 py-2">
                      <p className="font-semibold text-text-muted mb-0.5">Frequency</p>
                      <p className="font-medium text-text-primary">{rx.frequency}</p>
                    </div>
                    <div className="rounded-lg bg-surface-muted px-3 py-2">
                      <p className="font-semibold text-text-muted mb-0.5">Duration</p>
                      <p className="font-medium text-text-primary">{rx.duration}</p>
                    </div>
                  </div>
                  {rx.instructions && (
                    <p className="mt-2 text-xs text-text-secondary">
                      <span className="font-semibold text-text-muted">Instructions: </span>{rx.instructions}
                    </p>
                  )}
                  {rx.medicalRecord && (
                    <p className="mt-1 text-xs text-text-muted">
                      From record: <span className="font-medium text-text-secondary">{rx.medicalRecord.title}</span>
                    </p>
                  )}
                  <p className="mt-1 text-xs text-text-muted">{fmtDate(rx.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {rx.status === 'ACTIVE' && (
                    <>
                      <button
                        onClick={() => { setSelected(rx); setModal('edit'); }}
                        className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary-100"
                        title="Edit"
                      >
                        {icons.edit}
                      </button>
                      <button
                        onClick={() => handleDiscontinue(rx)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        title="Discontinue"
                      >
                        {icons.stop}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal title="Issue New Prescription" onClose={() => setModal(null)}>
          <PrescriptionForm onSubmit={handleCreate} loading={submitting} />
        </Modal>
      )}

      {/* Edit Modal */}
      {modal === 'edit' && selected && (
        <Modal title="Edit Prescription" onClose={() => { setModal(null); setSelected(null); }}>
          <PrescriptionForm initial={selected} onSubmit={handleUpdate} loading={submitting} />
        </Modal>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   APPOINTMENTS TAB
───────────────────────────────────────────────────────────── */
function AppointmentsTab({ appointments }) {
  if (!appointments || appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-text-muted">
          {icons.calendar}
        </div>
        <p className="text-sm font-semibold text-text-primary">No appointments found</p>
        <p className="mt-1 text-xs text-text-muted">No appointments with this patient yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-text-primary mb-4">Appointment History</h2>
      {appointments.map(apt => (
        <div key={apt.id} className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
          <div>
            <p className="text-sm font-semibold text-text-primary">{fmtDate(apt.appointmentDate)}</p>
            <p className="text-xs text-text-muted">
              Queue {apt.queueNumber || '—'}, {apt.startTime ? new Date(apt.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
            </p>
          </div>
          <StatusBadge status={apt.status} />
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   OVERVIEW TAB
───────────────────────────────────────────────────────────── */
function OverviewTab({ patient }) {
  const fields = [
    { label: 'Email', value: patient.user?.email },
    { label: 'Phone', value: patient.phone },
    { label: 'Date of Birth', value: fmtDate(patient.dateOfBirth) },
    { label: 'Age', value: patient.dateOfBirth ? `${age(patient.dateOfBirth)} years old` : '—' },
    { label: 'Gender', value: patient.gender || '—' },
    { label: 'Allergies', value: patient.allergies?.length ? patient.allergies.join(', ') : 'None reported' },
  ];

  return (
    <div>
      <h2 className="text-lg font-semibold text-text-primary mb-4">Patient Overview</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(f => (
          <div key={f.label} className="rounded-xl border border-border bg-surface-muted/50 p-4">
            <p className="mb-1 text-xs font-semibold text-text-muted">{f.label}</p>
            <p className="text-sm font-semibold text-text-primary">{f.value || '—'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT: PatientDetailPage
───────────────────────────────────────────────────────────── */
const TABS = [
  { id: 'overview', label: 'Overview', icon: icons.user },
  { id: 'appointments', label: 'Appointments', icon: icons.calendar },
  { id: 'records', label: 'Medical records', icon: icons.clipboard },
  { id: 'prescriptions', label: 'Prescriptions', icon: icons.pill },
];

export function PatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    let active = true;
    getPatient(patientId)
      .then(data => { if (active) setPatient(data.patient); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patientId]);

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-center py-24 text-primary">
          {icons.spinner}
          <span className="ml-2 text-sm text-text-muted">Loading patient…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <button onClick={() => navigate('/doctor/patients')} className="mt-4 text-sm font-semibold text-primary hover:underline">
            ← Back to Patients
          </button>
        </div>
      </div>
    );
  }

  if (!patient) return null;

  const patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim() || 'Patient';

  return (
    <div>
      <BackLink to="/doctor/patients">Patients</BackLink>

      {/* Patient header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar name={patientName} size="xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-text-primary">{patientName}</h1>
          <p className="mt-1 text-[15px] text-text-muted">
            {[patient.dateOfBirth ? `${age(patient.dateOfBirth)} years` : null, patient.gender, patient.user?.email].filter(Boolean).join(", ") || "No details on file"}
          </p>
          {patient.allergies?.length > 0 && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-sm text-red-800">
              <WarningCircle size={16} weight="fill" aria-hidden="true" />
              <span><span className="font-semibold">Allergies:</span> {patient.allergies.join(", ")}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setActiveTab("records")}
          className={buttonClass({ className: "shrink-0" })}
        >
          {icons.plus} New record
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-6 overflow-x-auto border-b border-border" role="tablist" aria-label="Patient sections">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "border-primary text-primary-800"
                : "border-transparent text-text-muted hover:text-text-primary"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-border bg-surface p-6">
        {activeTab === 'overview' && <OverviewTab patient={patient} />}
        {activeTab === 'appointments' && <AppointmentsTab appointments={patient.appointments} />}
        {activeTab === 'records' && <MedicalRecordsTab patientId={patientId} patientName={patientName} />}
        {activeTab === 'prescriptions' && <PrescriptionsTab patientId={patientId} patientName={patientName} />}
      </div>
    </div>
  );
}
