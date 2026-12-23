import React, { useState } from "react";

type Fmt = "bold" | "italic" | "underline";

const BUTTONS: { id: Fmt; label: string; icon: React.ReactNode }[] = [
  {
    id: "bold",
    label: "Bold",
    icon: (
      <path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    ),
  },
  {
    id: "italic",
    label: "Italic",
    icon: <path d="M10 5h8M6 19h8M14 5l-4 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
  {
    id: "underline",
    label: "Underline",
    icon: <path d="M7 4v7a5 5 0 0010 0V4M5 20h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
];

export default function IconToolbar() {
  const [active, setActive] = useState<Record<Fmt, boolean>>({ bold: false, italic: false, underline: false });

  const toggle = (id: Fmt) => setActive((a) => ({ ...a, [id]: !a[id] }));

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <div role="toolbar" aria-label="Text formatting" style={{ display: "inline-flex", gap: 4, padding: 4, border: "1px solid #ddd", borderRadius: 8 }}>
        {BUTTONS.map((b) => (
          <button
            key={b.id}
            aria-label={b.label}
            title={b.label}
            aria-pressed={active[b.id]}
            onClick={() => toggle(b.id)}
            style={{
              width: 36, height: 36, borderRadius: 6, cursor: "pointer", display: "inline-flex",
              alignItems: "center", justifyContent: "center",
              border: "1px solid transparent",
              background: active[b.id] ? "#dbeafe" : "transparent",
              color: active[b.id] ? "#1d4ed8" : "#333",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{b.icon}</svg>
          </button>
        ))}
      </div>
      <p
        style={{
          marginTop: 16, fontSize: 16,
          fontWeight: active.bold ? 700 : 400,
          fontStyle: active.italic ? "italic" : "normal",
          textDecoration: active.underline ? "underline" : "none",
        }}
      >
        Sample text to format.
      </p>
    </div>
  );
}
