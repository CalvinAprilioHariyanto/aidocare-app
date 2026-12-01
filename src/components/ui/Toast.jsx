import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Info, Warning, X, XCircle } from '@phosphor-icons/react';

// ── Toast Context & Hook ────────────────────────────────────────
let _addToast = null;

// eslint-disable-next-line react-refresh/only-export-components
export function toast(message, type = 'success') {
  if (_addToast) _addToast({ message, type, id: Date.now() + Math.random() });
}

// ── Toast Item ──────────────────────────────────────────────────
function ToastItem({ item, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(item.id), 4000);
    return () => clearTimeout(timer);
  }, [item.id, onRemove]);

  const colors = {
    success: 'bg-slate-900 text-white',
    error: 'bg-error text-white',
    warning: 'bg-warning text-white',
    info: 'bg-info text-white',
  };

  const icons = {
    success: <CheckCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />,
    error: <XCircle size={18} weight="fill" className="shrink-0" aria-hidden="true" />,
    warning: <Warning size={18} weight="fill" className="shrink-0" aria-hidden="true" />,
    info: <Info size={18} weight="fill" className="shrink-0" aria-hidden="true" />,
  };

  return (
    <div className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg text-sm font-medium animate-in slide-in-from-right ${colors[item.type] || colors.success}`}>
      {icons[item.type] || icons.success}
      <span>{item.message}</span>
      <button
        onClick={() => onRemove(item.id)}
        className="ml-2 opacity-70 hover:opacity-100 transition-opacity"
        aria-label="Dismiss"
      >
        <X size={14} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}

// ── Toast Container ─────────────────────────────────────────────
export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((item) => {
    setToasts(prev => [...prev.slice(-4), item]);
  }, []);

  useEffect(() => {
    _addToast = addToast;
    return () => { _addToast = null; };
  }, [addToast]);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
      {toasts.map(item => (
        <ToastItem key={item.id} item={item} onRemove={removeToast} />
      ))}
    </div>
  );
}
