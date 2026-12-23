import React, { useId, useRef, useState } from "react";

export default function RangeSlider() {
  const [value, setValue] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

  const setFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setValue(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromPointer(e.clientX);
    (e.currentTarget.querySelector('[role="slider"]') as HTMLElement | null)?.focus();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromPointer(e.clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next = value;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = value + 1;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = value - 1;
        break;
      case "PageUp":
        next = value + 10;
        break;
      case "PageDown":
        next = value - 10;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
      default:
        return;
    }
    e.preventDefault();
    setValue(clamp(next));
  };

  return (
    <div className="rs-root">
      <style>{css}</style>
      <span id={labelId} className="rs-label">Volume</span>
      <div className="rs-row">
        <div
          ref={trackRef}
          className="rs-track"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
        >
          <div className="rs-fill" style={{ width: `${value}%` }} />
          <div
            role="slider"
            tabIndex={0}
            aria-labelledby={labelId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
            aria-valuetext={`${value} percent`}
            className="rs-thumb"
            style={{ left: `${value}%` }}
            onKeyDown={onKeyDown}
          />
        </div>
        <output className="rs-out">{value}</output>
      </div>
    </div>
  );
}

const css = `
.rs-root { width: 280px; color: #111827; }
.rs-label { display: block; font-weight: 600; margin-bottom: 8px; }
.rs-row { display: flex; align-items: center; gap: 12px; }
.rs-track { position: relative; flex: 1; height: 8px; border-radius: 4px; background: #d1d5db; cursor: pointer; touch-action: none; margin: 10px 0; }
.rs-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; background: #1d4ed8; }
.rs-thumb { position: absolute; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; background: #fff; border: 3px solid #1d4ed8; box-sizing: border-box; }
.rs-thumb:focus-visible { outline: 3px solid #111827; outline-offset: 2px; }
.rs-out { min-width: 2.5ch; text-align: right; font-variant-numeric: tabular-nums; }
`;
