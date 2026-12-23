import React, { useId, useState } from "react";

const MAX = 5;

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif" },
  group: { display: "inline-flex", gap: 4, border: "none", padding: 0, margin: 0 },
  star: {
    background: "none",
    border: "none",
    padding: 2,
    cursor: "pointer",
    lineHeight: 0,
    borderRadius: 4,
  },
  legend: { fontWeight: 600, marginBottom: 6, padding: 0 },
  status: { marginTop: 8, fontSize: 14, color: "#565c65" },
};

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon
        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        fill={filled ? "#f2b600" : "none"}
        stroke={filled ? "#c28a00" : "#767676"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const groupId = useId();

  const display = hover || rating;

  const choose = (value: number) => {
    setRating(value);
    setFocusIndex(value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(index + 1, MAX);
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(index - 1, 1);
    if (event.key === "Home") next = 1;
    if (event.key === "End") next = MAX;
    if (next !== null) {
      event.preventDefault();
      choose(next);
      document.getElementById(`${groupId}-star-${next}`)?.focus();
    }
  };

  return (
    <div style={styles.root}>
      <fieldset style={styles.group} role="radiogroup" aria-labelledby={`${groupId}-legend`} onMouseLeave={() => setHover(0)}>
        <legend id={`${groupId}-legend`} style={styles.legend}>
          Rate this product
        </legend>
        <div style={{ display: "flex", gap: 4 }}>
          {Array.from({ length: MAX }, (_, i) => {
            const value = i + 1;
            const isChecked = rating === value;
            return (
              <button
                key={value}
                id={`${groupId}-star-${value}`}
                type="button"
                role="radio"
                aria-checked={isChecked}
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                tabIndex={value === (rating || focusIndex || 1) ? 0 : -1}
                style={styles.star}
                onClick={() => choose(value)}
                onMouseEnter={() => setHover(value)}
                onKeyDown={(event) => handleKeyDown(event, value)}
              >
                <StarIcon filled={value <= display} />
              </button>
            );
          })}
        </div>
      </fieldset>
      <p role="status" style={styles.status}>
        {rating ? `${rating} of ${MAX} stars selected` : `No rating yet`}
      </p>
    </div>
  );
}
