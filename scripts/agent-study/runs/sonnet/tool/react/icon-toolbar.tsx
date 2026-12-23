import React, { useRef, useState } from "react";

type Fmt = "bold" | "italic" | "underline";

const BUTTONS: { id: Fmt; label: string; path: React.ReactNode }[] = [
  {
    id: "bold",
    label: "Bold",
    path: <path d="M6 4h7a4 4 0 010 8H6zM6 12h8a4 4 0 010 8H6z" fill="none" stroke="currentColor" strokeWidth="2" />,
  },
  {
    id: "italic",
    label: "Italic",
    path: <path d="M10 4h8M6 20h8M15 4L9 20" fill="none" stroke="currentColor" strokeWidth="2" />,
  },
  {
    id: "underline",
    label: "Underline",
    path: <path d="M7 4v7a5 5 0 0010 0V4M5 21h14" fill="none" stroke="currentColor" strokeWidth="2" />,
  },
];

export default function IconToolbar() {
  const [state, setState] = useState<Record<Fmt, boolean>>({ bold: false, italic: false, underline: false });
  const [focusIdx, setFocusIdx] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next = focusIdx;
    if (e.key === "ArrowRight") next = (focusIdx + 1) % BUTTONS.length;
    else if (e.key === "ArrowLeft") next = (focusIdx - 1 + BUTTONS.length) % BUTTONS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = BUTTONS.length - 1;
    else return;
    e.preventDefault();
    setFocusIdx(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <style>{css}</style>
      <div role="toolbar" aria-label="Text formatting" className="it-bar" onKeyDown={onKeyDown}>
        {BUTTONS.map((b, i) => (
          <button
            key={b.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            className="it-btn"
            aria-label={b.label}
            aria-pressed={state[b.id]}
            tabIndex={i === focusIdx ? 0 : -1}
            onFocus={() => setFocusIdx(i)}
            onClick={() => setState((s) => ({ ...s, [b.id]: !s[b.id] }))}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {b.path}
            </svg>
          </button>
        ))}
      </div>
      <p
        className="it-sample"
        style={{
          fontWeight: state.bold ? 700 : 400,
          fontStyle: state.italic ? "italic" : "normal",
          textDecoration: state.underline ? "underline" : "none",
        }}
      >
        Sample text
      </p>
    </div>
  );
}

const css = `
.it-bar { display: inline-flex; gap: 4px; padding: 4px; border: 1px solid #9ca3af; border-radius: 8px; background: #fff; }
.it-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: #111827; cursor: pointer; }
.it-btn:hover { background: #e5e7eb; }
.it-btn[aria-pressed="true"] { background: #1d4ed8; color: #fff; }
.it-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.it-sample { margin: 12px 0 0; color: #111827; }
`;
