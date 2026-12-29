import React, { useId, useState } from "react";

const css = `
.ts{display:inline-flex;align-items:center;gap:12px;color:#1a1a1a}
.ts-btn{position:relative;width:48px;height:28px;border-radius:14px;border:2px solid #1a1a1a;background:#fff;cursor:pointer;padding:0}
.ts-btn[aria-checked="true"]{background:#0050d0;border-color:#0050d0}
.ts-knob{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#1a1a1a;transition:transform .15s}
.ts-btn[aria-checked="true"] .ts-knob{transform:translateX(20px);background:#fff}
.ts-btn:focus-visible{outline:3px solid #0050d0;outline-offset:3px}
.ts-state{min-width:2.5em}
@media (prefers-reduced-motion:reduce){.ts-knob{transition:none}}
`;

export default function ToggleSwitch() {
  const [on, setOn] = useState(false);
  const id = useId();
  return (
    <div className="ts">
      <style>{css}</style>
      <span id={id}>Email notifications</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        className="ts-btn"
        onClick={() => setOn(!on)}
      >
        <span className="ts-knob" aria-hidden="true" />
      </button>
      <span className="ts-state" aria-hidden="true">{on ? "On" : "Off"}</span>
    </div>
  );
}
