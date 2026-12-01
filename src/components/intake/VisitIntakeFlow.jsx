import { useEffect, useState } from 'react';
import { ChatCircleText, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { getIntakeQuestions, getIntakeStatus, submitIntake } from '../../services/appointmentService';
import { EmergencyNotice } from './EmergencyNotice';
import { VisitBrief } from './VisitBrief';

const textareaClass =
  'w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10';

/**
 * Optional pre-visit step: the patient describes why they're coming, answers up to 3 follow-up
 * questions, and the doctor receives a short brief. Emergencies are caught before any AI call.
 *
 * Steps: describe -> questions -> done | emergency
 */
export function VisitIntakeFlow({ appointmentId, existingBrief, onSaved }) {
  const [available, setAvailable] = useState(null);
  const [step, setStep] = useState(existingBrief ? 'done' : 'describe');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [brief, setBrief] = useState(existingBrief || null);
  const [guidance, setGuidance] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getIntakeStatus()
      .then((ok) => active && setAvailable(ok))
      .catch(() => active && setAvailable(false));
    return () => {
      active = false;
    };
  }, []);

  if (available === false && !brief) return null; // Feature switched off on this server: show nothing.
  if (available === null && !brief) return null;

  async function handleDescribe(event) {
    event.preventDefault();
    if (description.trim().length < 5) {
      setError('Write a few words about why you’re coming in.');
      return;
    }
    if (!consent) {
      setError('Tick the box to let the AI assistant read your description.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await getIntakeQuestions(description.trim());
      if (result.emergency) {
        setGuidance(result.guidance);
        setStep('emergency');
        return;
      }
      if (!result.questions?.length) {
        await finish([]);
        return;
      }
      setQuestions(result.questions);
      setAnswers(result.questions.map(() => ''));
      setStep('questions');
    } catch (err) {
      setError(err.status === 503 ? 'The assistant isn’t available right now. Your visit is still booked.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  async function finish(answerList) {
    setBusy(true);
    setError('');
    try {
      const payload = questions
        .map((question, i) => ({ question, answer: (answerList[i] || '').trim() }))
        .filter((qa) => qa.answer);
      const result = await submitIntake(appointmentId, { description: description.trim(), answers: payload });
      setBrief(result.brief);
      onSaved?.(result.brief);
      if (result.emergency) {
        setGuidance(result.guidance);
        setStep('emergency');
      } else {
        setStep('done');
      }
    } catch (err) {
      setError(err.status === 503 ? 'The assistant isn’t available right now. Your visit is still booked.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 text-left sm:p-6" aria-labelledby="intake-title">
      {step === 'describe' && (
        <form onSubmit={handleDescribe} className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-mint text-primary">
              <ChatCircleText size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 id="intake-title" className="text-base font-semibold text-text-primary">Help your doctor prepare</h2>
              <p className="mt-0.5 text-sm text-text-muted">Optional. Takes about a minute, and your doctor reads it before calling you in.</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="intake-description" className="text-sm font-medium text-text-primary">What’s the visit for?</label>
            <textarea
              id="intake-description"
              rows={4}
              maxLength={1500}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError('');
              }}
              className={textareaClass}
              placeholder="For example: itchy rash on my arm for 3 days, getting worse at night. You can write in English or Bahasa Indonesia."
            />
          </div>

          <Checkbox
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            label="I agree that an AI service reads what I write here to prepare a short summary for my doctor. It won’t receive my name or contact details."
          />

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
              <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">This doesn’t diagnose anything. Your doctor will.</p>
            <Button type="submit" size="md" loading={busy}>
              {busy ? 'Reading' : 'Continue'}
            </Button>
          </div>
        </form>
      )}

      {step === 'questions' && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 id="intake-title" className="text-base font-semibold text-text-primary">A few quick questions</h2>
            <p className="mt-0.5 text-sm text-text-muted">Answer what you can. Skip anything you’re unsure about.</p>
          </div>
          {questions.map((question, i) => (
            <div key={question} className="flex flex-col gap-1.5">
              <label htmlFor={`intake-q-${i}`} className="text-sm font-medium text-text-primary">{question}</label>
              <textarea
                id={`intake-q-${i}`}
                rows={2}
                maxLength={600}
                value={answers[i]}
                onChange={(e) => setAnswers((current) => current.map((a, j) => (j === i ? e.target.value : a)))}
                className={textareaClass}
              />
            </div>
          ))}
          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
              <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="button" size="md" onClick={() => finish(answers)} loading={busy}>
              {busy ? 'Preparing your brief' : 'Send to my doctor'}
            </Button>
          </div>
        </div>
      )}

      {step === 'emergency' && <EmergencyNotice guidance={guidance} />}

      {step === 'done' && brief && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle size={20} weight="fill" className="text-primary" aria-hidden="true" />
            <h2 id="intake-title" className="text-base font-semibold text-text-primary">Your doctor will see this before your visit</h2>
          </div>
          <VisitBrief brief={brief} />
        </div>
      )}
    </section>
  );
}
