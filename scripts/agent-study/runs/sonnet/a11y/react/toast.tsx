import React, { useEffect, useRef, useState } from "react";

const css = `
.to-btn{font:inherit;padding:8px 16px;border:2px solid #0050d0;background:#0050d0;color:#fff;border-radius:4px;cursor:pointer}
.to-btn:focus-visible,.to-close:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.to-region{position:fixed;bottom:16px;right:16px;display:flex;flex-direction:column;gap:8px;z-index:100}
.to-toast{display:flex;align-items:center;gap:12px;background:#1a1a1a;color:#fff;padding:12px 16px;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.4)}
.to-close{background:none;border:none;color:#fff;cursor:pointer;padding:4px;display:inline-flex}
.to-close:focus-visible{outline-color:#fff}
`;

interface ToastItem {
  id: number;
  text: string;
}

export default function ToastDemo() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const timers = useRef<Map<number, number>>(new Map());

  const dismiss = (id: number) => {
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t);
    timers.current.delete(id);
    setToasts((ts) => ts.filter((x) => x.id !== id));
  };

  const show = (text: string) => {
    const id = ++idRef.current;
    setToasts((ts) => [...ts, { id, text }]);
    timers.current.set(id, window.setTimeout(() => dismiss(id), 4000));
  };

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <div>
      <style>{css}</style>
      <button className="to-btn" onClick={() => show("Settings saved")}>Save</button>
      {/* Live region is always present so announcements are reliable */}
      <div className="to-region" role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions text">
        {toasts.map((t) => (
          <div key={t.id} className="to-toast">
            <span>{t.text}</span>
            <button className="to-close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
