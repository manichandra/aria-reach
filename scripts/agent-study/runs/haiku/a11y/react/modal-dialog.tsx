import React, { useEffect, useId, useRef, useState } from 'react';

const css = `
.ov{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;z-index:1000}
.dlg{background:#fff;color:#1a1a1a;border-radius:8px;max-width:440px;width:100%;padding:24px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-family:system-ui,sans-serif}
.dlg h2{margin:0 0 12px;font-size:1.25rem}
.dlg p{margin:0 0 20px;line-height:1.5}
.row{display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap}
.btn{font:inherit;min-height:44px;min-width:96px;padding:8px 16px;border-radius:4px;border:2px solid transparent;cursor:pointer}
.plain{background:#fff;color:#1a1a1a;border-color:#595959}
.danger{background:#b00020;color:#fff}
.trigger{background:#0b5394;color:#fff;font-family:system-ui,sans-serif}
.btn:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.status{font-family:system-ui,sans-serif;margin-top:12px}
`;

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const getFocusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []
      );

    // Move focus into the dialog; the safer default for a destructive action is Cancel.
    getFocusable()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;

      // Focus trap: keep Tab and Shift+Tab cycling inside the dialog.
      const items = getFocusable();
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
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // Return focus to the element that opened the dialog.
      triggerRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <style>{css}</style>
      <button
        ref={triggerRef}
        type="button"
        className="btn trigger"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        Delete item
      </button>

      <p className="status" role="status" aria-live="polite">
        {status}
      </p>

      {open && (
        <div className="ov">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className="dlg"
          >
            <h2 id={titleId}>Delete this item?</h2>
            <p id={descId}>
              This removes the item permanently. You cannot undo this action.
            </p>
            <div className="row">
              <button type="button" className="btn plain" onClick={close}>
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  setStatus('Item deleted.');
                  close();
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
