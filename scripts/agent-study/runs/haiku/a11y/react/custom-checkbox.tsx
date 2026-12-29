import React, { useId, useState } from 'react';

const css = `
.cbx{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:4px 8px 4px 4px;font-family:system-ui,sans-serif;font-size:1rem;color:#1a1a1a;cursor:pointer;user-select:none;border-radius:4px}
.cbx:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.box{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;box-sizing:border-box;border:2px solid #595959;border-radius:4px;background:#fff;color:#fff;flex-shrink:0}
.cbx[aria-checked="true"] .box{background:#0b5394;border-color:#0b5394}
`;

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);
  const labelId = useId();

  const toggle = () => setChecked((v) => !v);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // WAI-ARIA checkbox pattern: Space toggles the state.
    if (e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <>
      <style>{css}</style>
      <div
        role="checkbox"
        aria-checked={checked}
        aria-labelledby={labelId}
        tabIndex={0}
        className="cbx"
        onClick={toggle}
        onKeyDown={onKeyDown}
      >
        <span className="box" aria-hidden="true">
          {checked && (
            <svg viewBox="0 0 24 24" width="18" height="18" focusable="false">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span id={labelId}>I agree to the terms</span>
      </div>
    </>
  );
}
