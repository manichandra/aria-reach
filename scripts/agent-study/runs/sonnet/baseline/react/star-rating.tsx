import React, { useRef, useState } from "react";

export default function StarRating() {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const display = hover || value;

  const move = (n: number) => {
    const v = Math.min(5, Math.max(1, n));
    setValue(v);
    refs.current[v - 1]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); move((value || 0) + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); move((value || 2) - 1); }
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <div id="sr-label" style={{ marginBottom: 6, fontSize: 14 }}>Rate this product</div>
      <div role="radiogroup" aria-labelledby="sr-label" onKeyDown={onKeyDown} onMouseLeave={() => setHover(0)} style={{ display: "inline-flex", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            ref={(el) => { refs.current[n - 1] = el; }}
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            tabIndex={value === n || (value === 0 && n === 1) ? 0 : -1}
            onClick={() => setValue(n)}
            onMouseEnter={() => setHover(n)}
            style={{ background: "none", border: "none", padding: 2, cursor: "pointer" }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
                fill={n <= display ? "#f59e0b" : "none"}
                stroke={n <= display ? "#f59e0b" : "#9ca3af"}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ fontSize: 13, color: "#555", margin: "6px 0 0" }}>
        {value ? `You rated ${value} out of 5` : "No rating yet"}
      </p>
    </div>
  );
}
