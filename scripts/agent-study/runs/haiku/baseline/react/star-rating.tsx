import React, { useState } from "react";

const TOTAL = 5;

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif" },
  group: { display: "inline-flex", gap: 4 },
  star: {
    background: "none",
    border: "none",
    padding: 2,
    cursor: "pointer",
    lineHeight: 0,
  },
  caption: { marginTop: 8, fontSize: 14, color: "#555" },
};

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5l2.94 6.02 6.64.96-4.8 4.68 1.13 6.6L12 17.5l-5.91 3.26 1.13-6.6-4.8-4.68 6.64-.96z"
        fill={filled ? "#f5a623" : "none"}
        stroke="#f5a623"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const display = hover || rating;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setRating((r) => Math.min(TOTAL, r + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setRating((r) => Math.max(0, r - 1));
    }
  };

  return (
    <div style={styles.root}>
      <div
        role="slider"
        aria-label="Rating"
        aria-valuemin={0}
        aria-valuemax={TOTAL}
        aria-valuenow={rating}
        aria-valuetext={`${rating} of ${TOTAL} stars`}
        tabIndex={0}
        style={styles.group}
        onKeyDown={onKeyDown}
        onMouseLeave={() => setHover(0)}
      >
        {Array.from({ length: TOTAL }, (_, i) => i + 1).map((value) => (
          <button
            key={value}
            type="button"
            tabIndex={-1}
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
            style={styles.star}
            onMouseEnter={() => setHover(value)}
            onClick={() => setRating(value === rating ? 0 : value)}
          >
            <StarIcon filled={value <= display} />
          </button>
        ))}
      </div>
      <div style={styles.caption}>
        {rating > 0 ? `You rated ${rating} of ${TOTAL}` : "Select a rating"}
      </div>
    </div>
  );
}
