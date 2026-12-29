import React, { useEffect, useId, useRef, useState } from "react";

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const first = dialogRef.current?.querySelector<HTMLElement>("button");
    first?.focus();
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === "Tab") {
      const items = dialogRef.current?.querySelectorAll<HTMLElement>("button");
      if (!items || items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div>
      <style>{css}</style>
      <button ref={triggerRef} type="button" className="md-btn md-danger" onClick={() => setOpen(true)}>
        Delete item
      </button>
      {open && (
        <div className="md-backdrop" onClick={close}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className="md-dialog"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
          >
            <h2 id={titleId} className="md-title">Delete item?</h2>
            <p id={descId} className="md-body">
              This action cannot be undone. The item will be permanently removed.
            </p>
            <div className="md-actions">
              <button type="button" className="md-btn" onClick={close}>Cancel</button>
              <button type="button" className="md-btn md-danger" onClick={close}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const css = `
.md-btn { font: inherit; padding: 8px 16px; border: 1px solid #4b5563; border-radius: 6px; background: #fff; color: #111827; cursor: pointer; }
.md-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.md-danger { background: #b91c1c; border-color: #b91c1c; color: #fff; }
.md-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; }
.md-dialog { background: #fff; color: #111827; border-radius: 10px; padding: 24px; max-width: 400px; width: calc(100% - 32px); box-shadow: 0 10px 30px rgba(0,0,0,0.3); }
.md-title { margin: 0 0 8px; font-size: 1.25rem; }
.md-body { margin: 0 0 20px; }
.md-actions { display: flex; justify-content: flex-end; gap: 8px; }
`;
