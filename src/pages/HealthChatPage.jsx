import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowClockwise, CalendarPlus, PaperPlaneRight, Robot, ShieldCheck, WarningCircle } from '@phosphor-icons/react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Checkbox';
import { EmergencyNotice } from '../components/intake/EmergencyNotice';
import { sendChat } from '../services/appointmentService';
import { saveChatHandoff } from '../utils/chatHandoff';

const urgencyCopy = {
  self_care: { label: 'Can likely be managed at home for now', tone: 'bg-primary-50 text-primary-800' },
  see_doctor: { label: 'Worth booking a regular visit', tone: 'bg-sky-50 text-sky-800' },
  see_doctor_soon: { label: 'Best to see a doctor within a day or two', tone: 'bg-amber-50 text-amber-800' },
  emergency: { label: 'Needs emergency care now', tone: 'bg-red-50 text-red-800' },
};

const starters = [
  'I’ve had a cough for 5 days',
  'Itchy rash on my arm',
  'Headache that keeps coming back',
  'Saya demam sejak kemarin',
];

/**
 * "Ask Aido": a health assistant chat. General information and triage only, never a diagnosis.
 * When it suggests a specialty, the patient can book, and the chat travels with the booking
 * so the doctor gets a summary.
 */
export function HealthChatPage() {
  const navigate = useNavigate();
  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [latest, setLatest] = useState(null); // last assistant result: urgency, specialty, readyToBook, emergency
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  async function send(text) {
    const content = (text ?? draft).trim();
    if (!content || busy) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setBusy(true);
    setError('');
    try {
      const result = await sendChat(next);
      setMessages([...next, { role: 'assistant', content: result.reply }]);
      setLatest(result);
    } catch (err) {
      setError(err.status === 503 ? 'The assistant isn’t available right now. You can still book a visit directly.' : err.message);
      setMessages(messages); // roll back so the patient can retry
      setDraft(content);
    } finally {
      setBusy(false);
    }
  }

  function bookFromChat() {
    saveChatHandoff(messages, latest?.suggestedSpecialty || null);
    const query = latest?.suggestedSpecialty ? `?specialty=${encodeURIComponent(latest.suggestedSpecialty)}&from=chat` : '?from=chat';
    navigate(`/patient/find-doctor${query}`);
  }

  function restart() {
    setMessages([]);
    setLatest(null);
    setError('');
  }

  const urgency = latest?.urgency && urgencyCopy[latest.urgency];

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Ask Aido"
          description="Describe how you feel. Get general guidance and the right kind of doctor to see."
          actions={messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={restart}>
              <ArrowClockwise size={16} aria-hidden="true" />
              New chat
            </Button>
          )}
        />

        <p className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="note">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Aido is an AI assistant, not a doctor. It can’t diagnose you or prescribe medicine. Always confirm with a real doctor.
            In an emergency, call <a href="tel:119" className="font-semibold underline">119</a>.
          </span>
        </p>

        {!started ? (
          <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-surface p-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-mint text-primary">
              <Robot size={28} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-text-primary">Before we start</h2>
            <p className="mt-1 text-sm text-text-muted">
              Your messages are read by an AI service to reply. They aren’t saved unless you attach the chat to a visit you book.
            </p>
            <div className="mt-5 text-left">
              <Checkbox
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                label="I understand this isn’t medical advice, and I agree that an AI service reads my messages."
              />
            </div>
            <Button className="mt-5 w-full" disabled={!consent} onClick={() => setStarted(true)}>
              <ShieldCheck size={18} aria-hidden="true" />
              Start chatting
            </Button>
          </section>
        ) : (
          <section className="flex min-h-[60vh] flex-col overflow-hidden rounded-2xl border border-border bg-surface" aria-label="Chat with Aido">
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
              {messages.length === 0 && (
                <div className="py-6 text-center">
                  <p className="text-sm text-text-muted">What’s bothering you today? You can write in English or Bahasa Indonesia.</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {starters.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="rounded-full border border-border px-3.5 py-1.5 text-sm text-text-secondary transition-colors hover:border-primary-300 hover:bg-surface-mint hover:text-text-primary"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-mint text-primary" aria-hidden="true">
                      <Robot size={16} />
                    </span>
                  )}
                  <p
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                      m.role === 'user' ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md bg-surface-muted text-text-primary'
                    }`}
                  >
                    <span className="sr-only">{m.role === 'user' ? 'You: ' : 'Aido: '}</span>
                    {m.content}
                  </p>
                </div>
              ))}

              {busy && (
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-mint text-primary" aria-hidden="true">
                    <Robot size={16} />
                  </span>
                  Aido is typing…
                </div>
              )}

              {latest?.emergency && <EmergencyNotice guidance={latest.guidance} />}

              {latest && !latest.emergency && urgency && (
                <div className="rounded-2xl border border-border p-4">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${urgency.tone}`}>{urgency.label}</span>
                  {latest.readyToBook && (
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-text-secondary">
                        {latest.suggestedSpecialty ? (
                          <>Suggested: <span className="font-semibold text-text-primary">{latest.suggestedSpecialty}</span>. Your doctor will get a summary of this chat.</>
                        ) : (
                          'Book a visit and your doctor will get a summary of this chat.'
                        )}
                      </p>
                      <Button size="sm" onClick={bookFromChat}>
                        <CalendarPlus size={16} weight="bold" aria-hidden="true" />
                        {latest.suggestedSpecialty ? `Find a ${latest.suggestedSpecialty} doctor` : 'Book a visit'}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
                  <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}
              <div ref={endRef} />
            </div>

            <form
              className="flex items-end gap-2 border-t border-border p-3 sm:p-4"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <label htmlFor="chat-input" className="sr-only">Message Aido</label>
              <textarea
                id="chat-input"
                rows={1}
                maxLength={800}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Describe how you feel"
                className="max-h-40 min-h-[48px] flex-1 resize-none rounded-xl border border-border bg-surface px-3.5 py-3 text-[15px] text-text-primary outline-none transition placeholder:text-text-placeholder focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
              <Button type="submit" size="lg" disabled={!draft.trim()} loading={busy} aria-label="Send message">
                {!busy && <PaperPlaneRight size={18} weight="fill" aria-hidden="true" />}
              </Button>
            </form>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
