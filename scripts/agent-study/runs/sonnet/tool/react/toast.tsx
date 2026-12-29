import React, { useEffect, useRef, useState } from "react";

type ToastItem = { id: number; message: string };

export default function ToastDemo() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = (id: number) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setToasts((list) => list.filter((x) => x.id !== id));
  };

  const show = (message: string) => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, message }]);
    timers.current.set(id, setTimeout(() => dismiss(id), 4000));
  };

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  return (
    <div>
      <style>{css}</style>
      <button type="button" className="to-btn" onClick={() => show("Settings saved")}>
        Save
      </button>
      <div role="status" aria-live="polite" aria-atomic="false" className="to-region">
        {toasts.map((t) => (
          <div key={t.id} className="to-toast">
            <span>{t.message}</span>
            <button type="button" className="to-close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const css = `
.to-btn { font: inherit; padding: 8px 18px; border: 0; border-radius: 6px; background: #1d4ed8; color: #fff; cursor: pointer; }
.to-btn:focus-visible, .to-close:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.to-region { position: fixed; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 8px; z-index: 100; }
.to-toast { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: #111827; color: #fff; border-radius: 8px; box-shadow: 0 6px 18px rgba(0,0,0,0.3); }
.to-close { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border: 0; border-radius: 4px; background: transparent; color: #fff; cursor: pointer; }
.to-close:focus-visible { outline-color: #fff; }
`;
