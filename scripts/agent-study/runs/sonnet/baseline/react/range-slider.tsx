import React, { useRef, useState } from "react";

const MIN = 0;
const MAX = 100;

export default function RangeSlider() {
  const [value, setValue] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);

  const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

  const setFromX = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    setValue(clamp(((clientX - rect.left) / rect.width) * (MAX - MIN) + MIN));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromX(e.clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    switch (e.key) {
      case "ArrowRight": case "ArrowUp": setValue((v) => clamp(v + step)); break;
      case "ArrowLeft": case "ArrowDown": setValue((v) => clamp(v - step)); break;
      case "PageUp": setValue((v) => clamp(v + 10)); break;
      case "PageDown": setValue((v) => clamp(v - 10)); break;
      case "Home": setValue(MIN); break;
      case "End": setValue(MAX); break;
      default: return;
    }
    e.preventDefault();
  };

  const pct = ((value - MIN) / (MAX - MIN)) * 100;

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, width: 300 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 12 }}>
        <span id="rs-label">Volume</span>
        <span aria-hidden="true">{value}</span>
      </div>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        style={{ position: "relative", height: 24, display: "flex", alignItems: "center", cursor: "pointer", touchAction: "none" }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, height: 6, borderRadius: 3, background: "#e5e7eb" }} />
        <div style={{ position: "absolute", left: 0, width: `${pct}%`, height: 6, borderRadius: 3, background: "#2563eb" }} />
        <div
          role="slider"
          tabIndex={0}
          aria-labelledby="rs-label"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          onKeyDown={onKeyDown}
          style={{
            position: "absolute", left: `${pct}%`, width: 20, height: 20, marginLeft: -10, borderRadius: "50%",
            background: "#fff", border: "2px solid #2563eb", boxSizing: "border-box", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          }}
        />
      </div>
    </div>
  );
}
