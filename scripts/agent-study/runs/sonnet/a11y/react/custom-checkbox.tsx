import React, { useId, useState } from "react";

const css = `
.cc{display:inline-flex;align-items:center;gap:10px;color:#1a1a1a;cursor:pointer}
.cc-box{width:24px;height:24px;border:2px solid #1a1a1a;border-radius:4px;background:#fff;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex:none}
.cc-box[aria-checked="true"]{background:#0050d0;border-color:#0050d0}
.cc-box:focus-visible{outline:3px solid #0050d0;outline-offset:3px}
`;

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);
  const id = useId();

  const toggle = () => setChecked((c) => !c);

  return (
    <div className="cc" onClick={(e) => {
      if ((e.target as HTMLElement).closest('[role="checkbox"]')) return;
      toggle();
      (e.currentTarget.querySelector('[role="checkbox"]') as HTMLElement | null)?.focus();
    }}>
      <style>{css}</style>
      <span
        role="checkbox"
        tabIndex={0}
        aria-checked={checked}
        aria-labelledby={id}
        className="cc-box"
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
      >
        {checked && (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8.5l3.5 3.5L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        )}
      </span>
      <span id={id}>I agree to the terms</span>
    </div>
  );
}
