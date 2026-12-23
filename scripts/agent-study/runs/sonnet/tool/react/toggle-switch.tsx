import React, { useId, useState } from "react";

export default function ToggleSwitch() {
  const [on, setOn] = useState(false);
  const labelId = useId();

  return (
    <div className="ts-row">
      <style>{css}</style>
      <span id={labelId} className="ts-label">Email notifications</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={labelId}
        className={on ? "ts-switch ts-on" : "ts-switch"}
        onClick={() => setOn((v) => !v)}
      >
        <span className="ts-thumb" aria-hidden="true" />
        <span className="ts-state" aria-hidden="true">{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

const css = `
.ts-row { display: inline-flex; align-items: center; gap: 12px; color: #111827; }
.ts-label { font-weight: 600; }
.ts-switch { position: relative; display: inline-flex; align-items: center; width: 64px; height: 32px; padding: 0 8px; border: 2px solid #374151; border-radius: 16px; background: #fff; color: #111827; cursor: pointer; justify-content: flex-end; font: inherit; font-size: 0.75rem; font-weight: 700; }
.ts-on { background: #1d4ed8; border-color: #1d4ed8; color: #fff; justify-content: flex-start; }
.ts-thumb { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #374151; transition: transform 0.2s; }
.ts-on .ts-thumb { transform: translateX(32px); background: #fff; }
.ts-switch:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .ts-thumb { transition: none; } }
`;
