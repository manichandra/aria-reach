import React, { useRef, useState } from 'react';

type Format = 'bold' | 'italic' | 'underline';

const TOOLS: { id: Format; label: string; path: string }[] = [
  { id: 'bold', label: 'Bold', path: 'M7 5h6.5a3.25 3.25 0 0 1 0 6.5H7zM7 11.5h7.5a3.25 3.25 0 0 1 0 6.5H7z' },
  { id: 'italic', label: 'Italic', path: 'M14 5h5M5 19h5M14 5l-4 14' },
  { id: 'underline', label: 'Underline', path: 'M8 4v7a4 4 0 0 0 8 0V4M5 20h14' },
];

const css = `
.tb-wrap{font-family:system-ui,sans-serif;color:#1a1a1a}
.tb{display:inline-flex;gap:4px;padding:4px;border:1px solid #767676;border-radius:6px;background:#fff}
.tbtn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:2px solid transparent;border-radius:4px;background:#fff;color:#1a1a1a;cursor:pointer}
.tbtn:hover{background:#e8f0fe}
.tbtn[aria-pressed="true"]{background:#1a1a1a;color:#fff}
.tbtn:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.preview{margin:16px 0 0;font-size:1.125rem}
`;

export default function IconToolbar() {
  const [pressed, setPressed] = useState<Record<Format, boolean>>({
    bold: false,
    italic: false,
    underline: false,
  });
  const [focusIndex, setFocusIndex] = useState(0);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (id: Format) => setPressed((p) => ({ ...p, [id]: !p[id] }));

  // Toolbar pattern: one tab stop, arrow keys move between buttons.
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TOOLS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TOOLS.length) % TOOLS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TOOLS.length - 1;

    if (next >= 0) {
      e.preventDefault();
      setFocusIndex(next);
      btnRefs.current[next]?.focus();
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="tb-wrap">
        <div role="toolbar" aria-label="Text formatting" className="tb">
          {TOOLS.map((tool, i) => (
            <button
              key={tool.id}
              ref={(el) => {
                btnRefs.current[i] = el;
              }}
              type="button"
              className="tbtn"
              aria-label={tool.label}
              aria-pressed={pressed[tool.id]}
              tabIndex={i === focusIndex ? 0 : -1}
              onClick={() => {
                toggle(tool.id);
                setFocusIndex(i);
              }}
              onFocus={() => setFocusIndex(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path
                  d={tool.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
        <p
          className="preview"
          style={{
            fontWeight: pressed.bold ? 700 : 400,
            fontStyle: pressed.italic ? 'italic' : 'normal',
            textDecoration: pressed.underline ? 'underline' : 'none',
          }}
        >
          Sample text
        </p>
      </div>
    </>
  );
}
