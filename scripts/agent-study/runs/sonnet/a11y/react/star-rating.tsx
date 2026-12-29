import React, { useId, useRef, useState } from "react";

const css = `
.sr-group{border:none;margin:0;padding:0;color:#1a1a1a}
.sr-group legend{font-weight:600;margin-bottom:6px;padding:0}
.sr-row{display:inline-flex;gap:4px}
.sr-star{width:36px;height:36px;border:none;background:none;padding:2px;cursor:pointer;color:#1a1a1a}
.sr-star:focus-visible{outline:3px solid #0050d0;outline-offset:2px;border-radius:4px}
.sr-star.hover svg path{stroke:#0050d0}
.sr-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
`;

export default function StarRating() {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const labelId = useId();

  const set = (n: number) => {
    const v = Math.min(5, Math.max(1, n));
    setValue(v);
    refs.current[v - 1]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      set(i === 4 ? 1 : i + 2);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      set(i === 0 ? 5 : i);
    } else if (e.key === "Home") {
      e.preventDefault();
      set(1);
    } else if (e.key === "End") {
      e.preventDefault();
      set(5);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      set(i + 1);
    }
  };

  const display = hover || value;
  const tabStop = value > 0 ? value - 1 : 0;

  return (
    <div className="sr-group">
      <style>{css}</style>
      <div id={labelId} style={{ fontWeight: 600, marginBottom: 6, color: "#1a1a1a" }}>Rate this product</div>
      <div role="radiogroup" aria-labelledby={labelId} className="sr-row" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n, i) => (
          <div
            key={n}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
            tabIndex={i === tabStop ? 0 : -1}
            className="sr-star"
            onClick={() => set(n)}
            onKeyDown={(e) => onKey(e, i)}
            onMouseEnter={() => setHover(n)}
          >
            <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" focusable="false">
              <path
                d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.1 5.5 22l1.7-7.4-5.7-5 7.5-.7z"
                fill={n <= display ? "#0050d0" : "#fff"}
                stroke={n <= display ? "#0050d0" : "#1a1a1a"}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        ))}
      </div>
      <p role="status" style={{ color: "#1a1a1a" }}>{value ? `You rated this ${value} out of 5.` : "No rating selected."}</p>
    </div>
  );
}
