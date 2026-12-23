import React, { useId, useState } from "react";

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);
  const labelId = useId();

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " ") {
      e.preventDefault();
      setChecked((c) => !c);
    }
  };

  return (
    <div className="cc-row">
      <style>{css}</style>
      <span
        role="checkbox"
        aria-checked={checked}
        aria-labelledby={labelId}
        tabIndex={0}
        className={checked ? "cc-box cc-checked" : "cc-box"}
        onClick={() => setChecked((c) => !c)}
        onKeyDown={onKeyDown}
      >
        {checked && (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d="M2 7.5l3.5 3.5L12 3.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        )}
      </span>
      <span id={labelId} className="cc-label" onClick={() => setChecked((c) => !c)}>
        I agree to the terms
      </span>
    </div>
  );
}

const css = `
.cc-row { display: inline-flex; align-items: center; gap: 10px; color: #111827; }
.cc-box { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 2px solid #374151; border-radius: 4px; background: #fff; color: #fff; cursor: pointer; }
.cc-checked { background: #1d4ed8; border-color: #1d4ed8; }
.cc-box:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.cc-label { cursor: pointer; user-select: none; }
`;
