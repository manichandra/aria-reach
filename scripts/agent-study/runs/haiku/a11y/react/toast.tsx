import React, { useCallback, useEffect, useRef, useState } from 'react';

const DURATION_MS = 4000;

type ToastItem = { id: number; message: string };

const css = `
.page{font-family:system-ui,sans-serif;color:#1a1a1a;padding:16px}
.save{font:inherit;min-height:44px;min-width:96px;padding:8px 16px;border:2px solid #0b5394;border-radius:4px;background:#0b5394;color:#fff;cursor:pointer}
.save:focus-visible,.close:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.viewport{position:fixed;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:2000}
.toast{display:flex;align-items:center;gap:12px;min-width:240px;max-width:360px;padding:12px 12px 12px 16px;background:#1a1a1a;color:#fff;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.3);font-family:system-ui,sans-serif}
.close{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;margin:-12px -8px -12px auto;border:0;background:none;color:#fff;cursor:pointer;border-radius:4px}
`;

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function Toast({
  id,
  message,
  onDismiss,
}: {
  id: number;
  message: string;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(DURATION_MS);
  const startedAt = useRef(0);

  // Auto-dismiss after the remaining time. Hovering or focusing pauses the timer,
  // so users who need more time can read or reach the close button.
  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, id, onDismiss]);

  return (
    <div
      className="toast"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <span>{message}</span>
      <button
        type="button"
        className="close"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(id)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

export default function ToastDemo() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((items) => items.filter((t) => t.id !== id));
  }, []);

  const showToast = (message: string) => {
    const id = nextId.current++;
    setToasts((items) => [...items, { id, message }]);
  };

  return (
    <>
      <style>{css}</style>
      <div className="page">
        <h2>Settings</h2>
        <button type="button" className="save" onClick={() => showToast('Settings saved')}>
          Save
        </button>
      </div>

      {/* The live region exists before any message is added so screen readers announce it. */}
      <div role="status" aria-live="polite" className="viewport">
        {toasts.map((t) => (
          <Toast key={t.id} id={t.id} message={t.message} onDismiss={dismiss} />
        ))}
      </div>
    </>
  );
}
