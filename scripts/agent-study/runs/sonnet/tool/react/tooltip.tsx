import React, { useEffect, useId, useState } from "react";

export default function Tooltip() {
  const [show, setShow] = useState(false);
  const tipId = useId();
  const inputId = useId();

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShow(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show]);

  return (
    <div className="tt-row">
      <style>{css}</style>
      <label htmlFor={inputId} className="tt-label">Password</label>
      <input id={inputId} type="password" className="tt-input" autoComplete="new-password" />
      <span
        className="tt-wrap"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        <button
          type="button"
          className="tt-btn"
          aria-label="Password requirements"
          aria-describedby={tipId}
          onFocus={() => setShow(true)}
          onBlur={() => setShow(false)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 9v5" stroke="currentColor" strokeWidth="2" />
            <circle cx="10" cy="6" r="1.1" fill="currentColor" />
          </svg>
        </button>
        <span id={tipId} role="tooltip" className="tt-tip" hidden={!show}>
          Your password must be 12 characters
        </span>
      </span>
    </div>
  );
}

const css = `
.tt-row { display: inline-flex; align-items: center; gap: 8px; color: #111827; }
.tt-label { font-weight: 600; }
.tt-input { font: inherit; padding: 6px 10px; border: 1px solid #4b5563; border-radius: 6px; }
.tt-input:focus-visible, .tt-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.tt-wrap { position: relative; display: inline-flex; }
.tt-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: #1d4ed8; cursor: pointer; }
.tt-tip { position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%); width: max-content; max-width: 240px; padding: 6px 10px; border-radius: 6px; background: #111827; color: #fff; font-size: 0.875rem; z-index: 10; }
`;
