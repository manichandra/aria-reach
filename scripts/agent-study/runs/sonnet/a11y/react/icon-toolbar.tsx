import React, { useRef, useState } from "react";

const css = `
.it{display:inline-flex;gap:4px;padding:4px;border:1px solid #1a1a1a;border-radius:6px;background:#fff}
.it button{width:40px;height:40px;border:2px solid transparent;background:#fff;color:#1a1a1a;border-radius:4px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.it button[aria-pressed="true"]{background:#0050d0;color:#fff}
.it button:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
`;

type Key = "bold" | "italic" | "underline";

const BUTTONS: { key: Key; label: string; icon: React.ReactNode }[] = [
  {
    key: "bold",
    label: "Bold",
    icon: (
      <path d="M6 4h6a3.5 3.5 0 010 7H6zM6 11h7a3.5 3.5 0 010 7H6z" fill="none" stroke="currentColor" strokeWidth="2.5" />
    ),
  },
  { key: "italic", label: "Italic", icon: <path d="M10 4h8M6 20h8M15 4L9 20" fill="none" stroke="currentColor" strokeWidth="2" /> },
  {
    key: "underline",
    label: "Underline",
    icon: <path d="M7 4v7a5 5 0 0010 0V4M5 21h14" fill="none" stroke="currentColor" strokeWidth="2" />,
  },
];

export default function IconToolbar() {
  const [state, setState] = useState<Record<Key, boolean>>({ bold: false, italic: false, underline: false });
  const [focusIdx, setFocusIdx] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (i: number) => {
    const n = (i + BUTTONS.length) % BUTTONS.length;
    setFocusIdx(n);
    refs.current[n]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      move(i + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      move(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(BUTTONS.length - 1);
    }
  };

  return (
    <div>
      <style>{css}</style>
      <div role="toolbar" aria-label="Text formatting" aria-controls="it-sample" className="it">
        {BUTTONS.map((b, i) => (
          <button
            key={b.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            aria-label={b.label}
            aria-pressed={state[b.key]}
            tabIndex={i === focusIdx ? 0 : -1}
            onFocus={() => setFocusIdx(i)}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => setState((s) => ({ ...s, [b.key]: !s[b.key] }))}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {b.icon}
            </svg>
          </button>
        ))}
      </div>
      <p
        id="it-sample"
        style={{
          color: "#1a1a1a",
          fontWeight: state.bold ? "bold" : "normal",
          fontStyle: state.italic ? "italic" : "normal",
          textDecoration: state.underline ? "underline" : "none",
        }}
      >
        Sample text
      </p>
    </div>
  );
}
