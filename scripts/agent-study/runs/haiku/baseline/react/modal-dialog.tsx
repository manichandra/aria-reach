import React, { useEffect, useRef, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  dialog: {
    background: "#fff",
    borderRadius: 8,
    padding: 24,
    width: "min(420px, 90vw)",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
    fontFamily: "system-ui, sans-serif",
  },
  title: { margin: "0 0 12px", fontSize: 20, fontWeight: 600 },
  body: { margin: "0 0 24px", fontSize: 15, lineHeight: 1.5, color: "#333" },
  actions: { display: "flex", justifyContent: "flex-end", gap: 8 },
  cancel: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #bbb",
    background: "#fff",
    cursor: "pointer",
  },
  confirm: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    background: "#c62828",
    color: "#fff",
    cursor: "pointer",
  },
  open: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    background: "#c62828",
    color: "#fff",
    cursor: "pointer",
  },
};

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") close();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [open]);

  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  const confirm = () => {
    // Perform the delete action here.
    close();
  };

  return (
    <>
      <button ref={openerRef} style={styles.open} onClick={() => setOpen(true)}>
        Delete item
      </button>

      {open && (
        <div style={styles.overlay} onMouseDown={close}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-body"
            style={styles.dialog}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h2 id="modal-title" style={styles.title}>
              Delete item?
            </h2>
            <p id="modal-body" style={styles.body}>
              This action cannot be undone. The item will be permanently removed.
            </p>
            <div style={styles.actions}>
              <button style={styles.cancel} onClick={close}>
                Cancel
              </button>
              <button style={styles.confirm} onClick={confirm}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
