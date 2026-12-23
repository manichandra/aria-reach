import React, { useId, useRef, useState } from 'react';

const MIN = 0;
const MAX = 100;

const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

const css = `
.vol{font-family:system-ui,sans-serif;color:#1a1a1a;max-width:360px}
.vol-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
.vol-label{font-weight:600}
.vol-value{font-variant-numeric:tabular-nums;color:#444}
.slider{position:relative;height:44px;touch-action:none;cursor:pointer}
.track{position:absolute;left:0;right:0;top:50%;height:8px;margin-top:-4px;border-radius:4px;background:#e0e0e0;box-shadow:inset 0 0 0 1px #767676}
.fill{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#0b5394}
.thumb{position:absolute;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#0b5394;border:2px solid #fff;box-shadow:0 0 0 1px #0b5394;box-sizing:border-box;cursor:grab}
.thumb:focus-visible{outline:3px solid #005fcc;outline-offset:3px}
`;

export default function VolumeSlider() {
  const [value, setValue] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const labelId = useId();

  const valueFromClientX = (clientX: number) => {
    const rect = sliderRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return value;
    const ratio = (clientX - rect.left) / rect.width;
    return clamp(Math.round(MIN + ratio * (MAX - MIN)));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setValue(valueFromClientX(e.clientX));
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setValue(valueFromClientX(e.clientX));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // WAI-ARIA slider keyboard model.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = value + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = value - 1;
        break;
      case 'PageUp':
        next = value + 10;
        break;
      case 'PageDown':
        next = value - 10;
        break;
      case 'Home':
        next = MIN;
        break;
      case 'End':
        next = MAX;
        break;
      default:
        return;
    }
    e.preventDefault();
    setValue(clamp(next));
  };

  return (
    <>
      <style>{css}</style>
      <div className="vol">
        <div className="vol-head">
          <span id={labelId} className="vol-label">
            Volume
          </span>
          <span className="vol-value" aria-hidden="true">
            {value}
          </span>
        </div>
        <div
          ref={sliderRef}
          className="slider"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="track">
            <div className="fill" style={{ width: `${value}%` }} />
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-labelledby={labelId}
            aria-orientation="horizontal"
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={value}
            aria-valuetext={`${value} percent`}
            className="thumb"
            style={{ left: `${value}%` }}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>
    </>
  );
}
