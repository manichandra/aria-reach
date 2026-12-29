import React, { useState } from "react";

type FormatKey = "bold" | "italic" | "underline";

const FORMATS: { key: FormatKey; label: string; icon: React.ReactNode }[] = [
  {
    key: "bold",
    label: "Bold",
    icon: (
      <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    ),
  },
  {
    key: "italic",
    label: "Italic",
    icon: (
      <path d="M14 4h-4M14 20H10M15 4L9 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    ),
  },
  {
    key: "underline",
    label: "Underline",
    icon: (
      <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
];

const styles: Record<string, React.CSSProperties> = {
  toolbar: {
    display: "inline-flex",
    gap: 4,
    padding: 4,
    border: "1px solid #ccc",
    borderRadius: 6,
    background: "#fafafa",
    fontFamily: "system-ui, sans-serif",
  },
  button: {
    width: 36,
    height: 36,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid transparent",
    borderRadius: 4,
    background: "transparent",
    color: "#333",
    cursor: "pointer",
  },
  pressed: { background: "#dbe6fd", borderColor: "#1a56db", color: "#1a56db" },
  preview: { marginTop: 12, fontSize: 16, color: "#222" },
};

export default function IconToolbar() {
  const [active, setActive] = useState<Record<FormatKey, boolean>>({
    bold: false,
    italic: false,
    underline: false,
  });

  const toggle = (key: FormatKey) => setActive((a) => ({ ...a, [key]: !a[key] }));

  const text = {
    fontWeight: active.bold ? 700 : 400,
    fontStyle: active.italic ? "italic" : "normal",
    textDecoration: active.underline ? "underline" : "none",
  } as React.CSSProperties;

  return (
    <div>
      <div role="toolbar" aria-label="Text formatting" style={styles.toolbar}>
        {FORMATS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-label={f.label}
            title={f.label}
            aria-pressed={active[f.key]}
            onClick={() => toggle(f.key)}
            style={{ ...styles.button, ...(active[f.key] ? styles.pressed : {}) }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              {f.icon}
            </svg>
          </button>
        ))}
      </div>
      <p style={{ ...styles.preview, ...text }}>The quick brown fox jumps over the lazy dog.</p>
    </div>
  );
}
