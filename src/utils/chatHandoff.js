// Carries a health-chat conversation into the booking flow (same browser tab only).
const KEY = 'aido_chat_handoff';

export function saveChatHandoff(messages, specialty) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ messages, specialty, savedAt: Date.now() }));
  } catch {
    // Storage unavailable: booking still works, just without the chat summary.
  }
}

export function readChatHandoff() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    // Ignore stale chats (older than 2 hours).
    if (!data?.messages?.length || Date.now() - data.savedAt > 2 * 60 * 60 * 1000) return null;
    return data;
  } catch {
    return null;
  }
}

export function clearChatHandoff() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
