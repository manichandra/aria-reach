import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.md-btn{font:inherit;padding:8px 16px;border-radius:4px;border:2px solid #1a1a1a;background:#fff;color:#1a1a1a;cursor:pointer}
.md-btn.danger{background:#b00020;border-color:#b00020;color:#fff}
.md-btn:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.md-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.md-dialog{background:#fff;color:#1a1a1a;border-radius:8px;padding:24px;max-width:420px;width:100%;box-shadow:0 8px 32px rgba(0,0,0,.4)}
.md-dialog h2{margin:0 0 12px;font-size:1.25rem}
.md-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}
`;

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === "Tab" && dialogRef.current) {
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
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
      <button ref={triggerRef} className="md-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Delete item
      </button>
      <p role="status">{status}</p>
      {open && (
        <div className="md-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className="md-dialog"
            onKeyDown={onKeyDown}
          >
            <h2 id={titleId}>Delete item?</h2>
            <p id={descId}>This will permanently delete the item. This action cannot be undone.</p>
            <div className="md-actions">
              <button ref={cancelRef} className="md-btn" onClick={close}>
                Cancel
              </button>
              <button
                className="md-btn danger"
                onClick={() => {
                  setStatus("Item deleted.");
                  close();
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
