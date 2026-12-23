import React, { useCallback, useEffect, useState } from "react";

const TOAST_DURATION_MS = 4000;

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif" },
  saveButton: {
    padding: "8px 18px",
    borderRadius: 6,
    border: "1px solid #1a4f9c",
    background: "#1a4f9c",
    color: "#ffffff",
    cursor: "pointer",
    font: "inherit",
  },
  region: {
    position: "fixed",
    right: 16,
    bottom: 16,
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  toast: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 220,
    padding: "12px 16px",
    borderRadius: 6,
    background: "#1b5e20",
    color: "#ffffff",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
  },
  dismiss: {
    marginLeft: "auto",
    background: "transparent",
    border: "none",
    color: "#ffffff",
    cursor: "pointer",
    padding: 4,
    lineHeight: 0,
  },
};

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" focusable="false">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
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
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <div style={styles.toast}>
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        style={styles.dismiss}
        onClick={() => onDismiss(id)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

export default function ToastDemo() {
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  const [nextId, setNextId] = useState(1);

  const showToast = (message: string) => {
    setToasts((current) => [...current, { id: nextId, message }]);
    setNextId((id) => id + 1);
  };

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <div style={styles.root}>
      <button type="button" style={styles.saveButton} onClick={() => showToast("Settings saved")}>
        Save
      </button>

      <div role="status" aria-live="polite" style={styles.region}>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            message={toast.message}
            onDismiss={removeToast}
          />
        ))}
      </div>
    </div>
  );
}
