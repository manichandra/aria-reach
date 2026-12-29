import React, { useState } from "react";

type FormatKey = "bold" | "italic" | "underline";

const FORMATS: { key: FormatKey; label: string; glyph: React.ReactNode }[] = [
  {
    key: "bold",
    label: "Bold",
    glyph: (
      <path d="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    ),
  },
  {
    key: "italic",
    label: "Italic",
    glyph: (
      <path d="M19 4h-9M14 20H5M15 4L9 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    ),
  },
  {
    key: "underline",
    label: "Underline",
    glyph: (
      <path d="M6 3v7a6 6 0 0 0 12 0V3M4 21h16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    ),
  },
];

const styles: Record<string, React.CSSProperties> = {
  toolbar: {
    display: "inline-flex",
    gap: 4,
    padding: 4,
    border: "1px solid #c6c6c6",
    borderRadius: 6,
    background: "#ffffff",
    fontFamily: "system-ui, sans-serif",
  },
  button: {
    width: 36,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid transparent",
    borderRadius: 4,
    background: "transparent",
    color: "#1a1a1a",
    cursor: "pointer",
    padding: 0,
  },
  pressed: { background: "#d9e8fb", borderColor: "#1a4f9c", color: "#0b2e5c" },
  status: { marginTop: 10, fontSize: 14, color: "#565c65", fontFamily: "system-ui, sans-serif" },
};

export default function IconToolbar() {
  const [active, setActive] = useState<Record<FormatKey, boolean>>({
    bold: false,
    italic: false,
    underline: false,
  });

  const toggle = (key: FormatKey) => {
    setActive((current) => ({ ...current, [key]: !current[key] }));
  };

  const activeLabels = FORMATS.filter((format) => active[format.key]).map((format) => format.label);

  return (
    <div>
      <div role="toolbar" aria-label="Text formatting" style={styles.toolbar}>
        {FORMATS.map((format) => {
          const isPressed = active[format.key];
          return (
            <button
              key={format.key}
              type="button"
              aria-label={format.label}
              aria-pressed={isPressed}
              title={format.label}
              style={{ ...styles.button, ...(isPressed ? styles.pressed : {}) }}
              onClick={() => toggle(format.key)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                {format.glyph}
              </svg>
            </button>
          );
        })}
      </div>
      <p role="status" style={styles.status}>
        {activeLabels.length ? `Active: ${activeLabels.join(", ")}` : "No formatting applied"}
      </p>
    </div>
  );
}
