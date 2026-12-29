import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.tt{position:relative;display:inline-flex;align-items:center;gap:8px;color:#1a1a1a}
.tt-btn{width:28px;height:28px;border:none;background:none;padding:2px;border-radius:50%;cursor:help;color:#0050d0;display:inline-flex}
.tt-btn:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.tt-tip{position:absolute;left:0;top:100%;margin-top:6px;background:#1a1a1a;color:#fff;padding:8px 12px;border-radius:4px;font-size:.875rem;white-space:nowrap;z-index:10}
`;

export default function Tooltip() {
  const [show, setShow] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const id = useId();
  const inputId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);

  const visible = show && (hovering || focused);

  useEffect(() => {
    setShow(hovering || focused);
  }, [hovering, focused]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShow(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible]);

  return (
    <div className="tt" ref={wrapRef}>
      <style>{css}</style>
      <label htmlFor={inputId}>Password</label>
      <input id={inputId} type="password" aria-describedby={id} autoComplete="new-password" style={{ font: "inherit", padding: 6, border: "2px solid #1a1a1a", borderRadius: 4 }} />
      <span
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        style={{ display: "inline-flex" }}
      >
        <button
          type="button"
          className="tt-btn"
          aria-label="Password requirements"
          aria-describedby={id}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="7.5" r="1.3" fill="currentColor" />
          </svg>
        </button>
      </span>
      <div
        id={id}
        role="tooltip"
        className="tt-tip"
        style={visible ? undefined : { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}
      >
        Your password must be 12 characters
      </div>
    </div>
  );
}
