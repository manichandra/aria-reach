import React, { useEffect, useId, useRef, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  dialog: {
    background: "#ffffff",
    color: "#1a1a1a",
    borderRadius: 8,
    width: "100%",
    maxWidth: 420,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
    fontFamily: "system-ui, sans-serif",
  },
  title: { margin: "0 0 12px", fontSize: 20, fontWeight: 600 },
  body: { margin: "0 0 24px", lineHeight: 1.5 },
  actions: { display: "flex", justifyContent: "flex-end", gap: 8 },
  cancel: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #767676",
    background: "#ffffff",
    cursor: "pointer",
    font: "inherit",
  },
  confirm: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #b00020",
    background: "#b00020",
    color: "#ffffff",
    cursor: "pointer",
    font: "inherit",
  },
  open: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #1a4f9c",
    background: "#1a4f9c",
    color: "#ffffff",
    cursor: "pointer",
    font: "inherit",
  },
};

export default function ModalDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();

  const close = () => {
    setIsOpen(false);
    openerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleOpen = () => setIsOpen(true);

  const handleConfirm = () => {
    // Perform the destructive action here.
    close();
  };

  return (
    <div>
      <button ref={openerRef} type="button" style={styles.open} onClick={handleOpen}>
        Delete item
      </button>

      {isOpen && (
        <div style={styles.overlay} onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            style={styles.dialog}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={titleId} style={styles.title}>
              Confirm deletion
            </h2>
            <p id={bodyId} style={styles.body}>
              Are you sure you want to delete this item? This action cannot be undone.
            </p>
            <div style={styles.actions}>
              <button ref={cancelRef} type="button" style={styles.cancel} onClick={close}>
                Cancel
              </button>
              <button type="button" style={styles.confirm} onClick={handleConfirm}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
