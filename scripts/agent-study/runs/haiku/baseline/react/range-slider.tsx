import React, { useRef, useState } from "react";

const MIN = 0;
const MAX = 100;

const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

const styles: Record<string, React.CSSProperties> = {
  root: { width: 320, fontFamily: "system-ui, sans-serif" },
  header: { display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14, color: "#333" },
  track: {
    position: "relative",
    height: 6,
    borderRadius: 3,
    background: "#ddd",
    cursor: "pointer",
    touchAction: "none",
  },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 3, background: "#1a56db" },
  thumb: {
    position: "absolute",
    top: "50%",
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    borderRadius: "50%",
    background: "#fff",
    border: "2px solid #1a56db",
    boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
    cursor: "grab",
    outline: "none",
  },
  thumbFocus: { boxShadow: "0 0 0 4px rgba(26,86,219,0.3)" },
};

export default function RangeSlider() {
  const [value, setValue] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const valueFromPointer = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return clamp(Math.round(MIN + ratio * (MAX - MIN)));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setDragging(true);
    setValue(valueFromPointer(e.clientX));
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging) setValue(valueFromPointer(e.clientX));
  };

  const onPointerUp = () => setDragging(false);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step;
    if (e.key === "Home") next = MIN;
    if (e.key === "End") next = MAX;
    if (e.key === "PageUp") next = value + 10;
    if (e.key === "PageDown") next = value - 10;
    if (next !== null) {
      e.preventDefault();
      setValue(clamp(next));
    }
  };

  const percent = ((value - MIN) / (MAX - MIN)) * 100;

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <span id="volume-label">Volume</span>
        <span aria-hidden="true">{value}</span>
      </div>

      <div
        ref={trackRef}
        style={styles.track}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div style={{ ...styles.fill, width: `${percent}%` }} />
        <div
          role="slider"
          aria-labelledby="volume-label"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            ...styles.thumb,
            left: `${percent}%`,
            ...(focused ? styles.thumbFocus : {}),
            cursor: dragging ? "grabbing" : "grab",
          }}
        />
      </div>
    </div>
  );
}
