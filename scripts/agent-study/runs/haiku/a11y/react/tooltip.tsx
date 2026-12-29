import React, { useId, useState } from 'react';

const css = `
.tip-wrap{position:relative;display:inline-flex;font-family:system-ui,sans-serif;color:#1a1a1a}
.info{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#0b5394;cursor:pointer}
.info:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
.tip{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);width:max-content;max-width:260px;padding:8px 12px;border-radius:4px;background:#1a1a1a;color:#fff;font-size:.875rem;line-height:1.4;box-shadow:0 2px 8px rgba(0,0,0,.3);z-index:20}
`;

export default function PasswordTooltip() {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const tipId = useId();

  // Shown on hover or keyboard focus. Escape dismisses it without moving focus (WCAG 1.4.13).
  const open = !dismissed && (hover || focus);

  return (
    <>
      <style>{css}</style>
      <div
        className="tip-wrap"
        onMouseEnter={() => {
          setHover(true);
          setDismissed(false);
        }}
        onMouseLeave={() => setHover(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            setDismissed(true);
          }
        }}
      >
        <button
          type="button"
          className="info"
          aria-label="Password requirements"
          aria-describedby={open ? tipId : undefined}
          onFocus={() => {
            setFocus(true);
            setDismissed(false);
          }}
          onBlur={() => setFocus(false)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
          </svg>
        </button>

        {open && (
          <span role="tooltip" id={tipId} className="tip">
            Your password must be 12 characters
          </span>
        )}
      </div>
    </>
  );
}
