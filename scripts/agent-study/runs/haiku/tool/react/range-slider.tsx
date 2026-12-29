import React, { useEffect, useId, useRef, useState } from "react";

const MIN = 0;
const MAX = 100;

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", width: 320 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 },
  label: { fontWeight: 600 },
  value: { fontVariantNumeric: "tabular-nums", color: "#565c65" },
  track: {
    position: "relative",
    height: 6,
    borderRadius: 3,
    background: "#dfe1e2",
    cursor: "pointer",
    touchAction: "none",
  },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 3, background: "#1a4f9c" },
  thumb: {
    position: "absolute",
    top: "50%",
    width: 22,
    height: 22,
    marginLeft: -11,
    marginTop: -11,
    borderRadius: "50%",
    background: "#ffffff",
    border: "2px solid #1a4f9c",
    boxSizing: "border-box",
    cursor: "grab",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  thumbFocus: { outline: "3px solid #2491ff", outlineOffset: 2 },
};

function clamp(value: number) {
  return Math.min(MAX, Math.max(MIN, Math.round(value)));
}

export default function RangeSlider() {
  const [volume, setVolume] = useState(50);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const valueFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return volume;
    const ratio = (clientX - rect.left) / rect.width;
    return clamp(MIN + ratio * (MAX - MIN));
  };

  useEffect(() => {
    if (!dragging) return;

    const onMove = (event: PointerEvent) => setVolume(valueFromPointer(event.clientX));
    const onUp = () => setDragging(false);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    // valueFromPointer reads only the track ref, so it is safe to omit here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  const handleTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    setVolume(valueFromPointer(event.clientX));
    setDragging(true);
  };

  const handleThumbKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 1;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = volume + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = volume - step;
        break;
      case "PageUp":
        next = volume + 10;
        break;
      case "PageDown":
        next = volume - 10;
        break;
      case "Home":
        next = MIN;
        break;
      case "End":
        next = MAX;
        break;
      default:
        break;
    }
    if (next !== null) {
      event.preventDefault();
      setVolume(clamp(next));
    }
  };

  const percent = ((volume - MIN) / (MAX - MIN)) * 100;

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <span id={labelId} style={styles.label}>
          Volume
        </span>
        <span style={styles.value} aria-hidden="true">
          {volume}
        </span>
      </div>

      <div
        ref={trackRef}
        style={styles.track}
        onPointerDown={handleTrackPointerDown}
      >
        <div style={{ ...styles.fill, width: `${percent}%` }} />
        <div
          role="slider"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={volume}
          aria-valuetext={`${volume} percent`}
          aria-orientation="horizontal"
          onKeyDown={handleThumbKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPointerDown={(event) => event.stopPropagation()}
          style={{
            ...styles.thumb,
            left: `${percent}%`,
            ...(focused ? styles.thumbFocus : {}),
          }}
        />
      </div>
    </div>
  );
}
