import { useState } from 'react';
import { ChatCircleDots, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { Button } from '../ui/Button';
import { submitIntakeFromChat } from '../../services/appointmentService';
import { clearChatHandoff } from '../../utils/chatHandoff';
import { EmergencyNotice } from './EmergencyNotice';
import { VisitBrief } from './VisitBrief';

/**
 * After booking from an "Ask Aido" chat: offer to send a summary of the chat to the doctor.
 * Only the patient's own words are summarized; the assistant's replies are ignored.
 */
export function ChatAttachCard({ appointmentId, handoff, onDone }) {
  const [state, setState] = useState('offer'); // offer | saving | done | skipped | emergency
  const [brief, setBrief] = useState(null);
  const [guidance, setGuidance] = useState(null);
  const [error, setError] = useState('');
  const userTurns = handoff.messages.filter((m) => m.role === 'user').length;

  async function attach() {
    setState('saving');
    setError('');
    try {
      const result = await submitIntakeFromChat(appointmentId, handoff.messages);
      clearChatHandoff();
      setBrief(result.brief);
      setGuidance(result.guidance || null);
      setState(result.emergency ? 'emergency' : 'done');
      onDone?.(result.brief);
    } catch (err) {
      setError(err.status === 503 ? 'The assistant isn’t available right now. Your visit is still booked.' : err.message);
      setState('offer');
    }
  }

  if (state === 'skipped') return null;
  if (state === 'emergency') return <EmergencyNotice guidance={guidance} />;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 text-left sm:p-6">
      {state === 'done' && brief ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-base font-semibold text-text-primary">
            <CheckCircle size={20} weight="fill" className="text-primary" aria-hidden="true" />
            Your doctor will see this before your visit
          </p>
          <VisitBrief brief={brief} />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-mint text-primary">
              <ChatCircleDots size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-text-primary">Send your Aido chat to the doctor?</h2>
              <p className="mt-0.5 text-sm text-text-muted">
                We’ll turn your {userTurns} {userTurns === 1 ? 'message' : 'messages'} into a short summary your doctor reads before the visit.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800">
              <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                clearChatHandoff();
                setState('skipped');
              }}
            >
              Don’t send
            </Button>
            <Button size="md" onClick={attach} loading={state === 'saving'}>
              {state === 'saving' ? 'Preparing summary' : 'Send summary'}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
