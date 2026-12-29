import React, { useId, useRef, useState } from "react";

const css = `
.rs{max-width:360px;color:#1a1a1a}
.rs-label{display:flex;justify-content:space-between;font-weight:600;margin-bottom:8px}
.rs-track{position:relative;height:8px;background:#d0d0d0;border:1px solid #1a1a1a;border-radius:4px;margin:16px 12px;touch-action:none;cursor:pointer}
.rs-fill{position:absolute;left:0;top:0;bottom:0;background:#0050d0;border-radius:4px}
.rs-thumb{position:absolute;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#fff;border:3px solid #0050d0;box-sizing:border-box}
.rs-thumb:focus-visible{outline:3px solid #1a1a1a;outline-offset:3px}
`;

const MIN = 0;
const MAX = 100;

export default function RangeSlider() {
  const [value, setValue] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

  const fromPointer = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r) return;
    setValue(clamp(MIN + ((clientX - r.left) / r.width) * (MAX - MIN)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    let v = value;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp": v = value + 1; break;
      case "ArrowLeft":
      case "ArrowDown": v = value - 1; break;
      case "PageUp": v = value + 10; break;
      case "PageDown": v = value - 10; break;
      case "Home": v = MIN; break;
      case "End": v = MAX; break;
      default: return;
    }
    e.preventDefault();
    setValue(clamp(v));
  };

  const pct = ((value - MIN) / (MAX - MIN)) * 100;

  return (
    <div className="rs">
      <style>{css}</style>
      <div className="rs-label">
        <span id={labelId}>Volume</span>
        <span aria-hidden="true">{value}</span>
      </div>
      <div
        ref={trackRef}
        className="rs-track"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
          thumbRef.current?.focus();
        }}
        onPointerMove={(e) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
        }}
      >
        <div className="rs-fill" style={{ width: `${pct}%` }} />
        <div
          ref={thumbRef}
          role="slider"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          aria-valuetext={`${value} percent`}
          aria-orientation="horizontal"
          className="rs-thumb"
          style={{ left: `${pct}%` }}
          onKeyDown={onKey}
        />
      </div>
    </div>
  );
}
