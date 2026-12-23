import React, { useEffect, useRef, useState } from "react";

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>("button") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "Tab") {
        const els = focusables();
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      triggerRef.current?.focus();
    };
  }, [open]);

  return (
    <div style={styles.wrap}>
      <button ref={triggerRef} style={styles.danger} onClick={() => setOpen(true)}>
        Delete item
      </button>
      {open && (
        <div style={styles.overlay} onClick={() => setOpen(false)}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="md-title"
            aria-describedby="md-body"
            style={styles.dialog}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="md-title" style={styles.title}>Delete item?</h2>
            <p id="md-body" style={styles.body}>
              This action cannot be undone. The item will be permanently removed.
            </p>
            <div style={styles.actions}>
              <button style={styles.secondary} onClick={() => setOpen(false)}>Cancel</button>
              <button style={styles.danger} onClick={() => setOpen(false)}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { fontFamily: "system-ui, sans-serif", padding: 24 },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
  },
  dialog: {
    background: "#fff", borderRadius: 8, padding: 24, width: 400, maxWidth: "90vw",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  title: { margin: "0 0 8px", fontSize: 20 },
  body: { margin: "0 0 20px", color: "#444", lineHeight: 1.5 },
  actions: { display: "flex", justifyContent: "flex-end", gap: 8 },
  danger: {
    background: "#c62828", color: "#fff", border: "none", borderRadius: 6,
    padding: "8px 16px", fontSize: 14, cursor: "pointer",
  },
  secondary: {
    background: "#fff", color: "#222", border: "1px solid #bbb", borderRadius: 6,
    padding: "8px 16px", fontSize: 14, cursor: "pointer",
  },
};
