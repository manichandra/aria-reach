import React, { useId, useState } from 'react';

const css = `
.sw-wrap{display:flex;align-items:center;gap:12px;font-family:system-ui,sans-serif;color:#1a1a1a}
.sw{position:relative;width:52px;height:28px;min-width:52px;padding:0;border:2px solid #595959;border-radius:14px;background:#767676;cursor:pointer;flex-shrink:0}
.sw[aria-checked="true"]{background:#0b5394;border-color:#0b5394}
.sw:focus-visible{outline:3px solid #005fcc;outline-offset:3px}
.knob{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s ease}
.sw[aria-checked="true"] .knob{transform:translateX(24px)}
.state{font-size:.9rem;color:#444;min-width:24px}
@media (prefers-reduced-motion: reduce){.knob{transition:none}}
`;

export default function ToggleSwitch() {
  const [on, setOn] = useState(false);
  const labelId = useId();

  return (
    <>
      <style>{css}</style>
      <div className="sw-wrap">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={labelId}
          className="sw"
          onClick={() => setOn((v) => !v)}
        >
          <span className="knob" aria-hidden="true" />
        </button>
        <span id={labelId}>Email notifications</span>
        <span className="state" aria-hidden="true">
          {on ? 'On' : 'Off'}
        </span>
      </div>
    </>
  );
}
