import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type ToastItem = { id: number; message: string };

const DURATION_MS = 4000;

const ToastContext = createContext<{ showToast: (message: string) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

const styles: Record<string, React.CSSProperties> = {
  stack: {
    position: "fixed",
    bottom: 24,
    right: 24,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    zIndex: 2000,
    fontFamily: "system-ui, sans-serif",
  },
  toast: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 240,
    padding: "12px 16px",
    background: "#1b5e20",
    color: "#fff",
    borderRadius: 6,
    boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
    fontSize: 15,
  },
  close: {
    marginLeft: "auto",
    background: "none",
    border: "none",
    color: "#fff",
    cursor: "pointer",
    fontSize: 16,
  },
};

function ToastItemView({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div role="status" aria-live="polite" style={styles.toast}>
      <span>{toast.message}</span>
      <button style={styles.close} aria-label="Dismiss" onClick={() => onDismiss(toast.id)}>
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const showToast = useCallback((message: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, message }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={styles.stack}>
        {toasts.map((t) => (
          <ToastItemView key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function SettingsForm() {
  const { showToast } = useToast();
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Settings</h2>
      <button
        onClick={() => showToast("Settings saved")}
        style={{
          padding: "10px 18px",
          borderRadius: 6,
          border: "none",
          background: "#1a56db",
          color: "#fff",
          fontSize: 15,
          cursor: "pointer",
        }}
      >
        Save
      </button>
    </div>
  );
}

export default function Toast() {
  return (
    <ToastProvider>
      <SettingsForm />
    </ToastProvider>
  );
}
