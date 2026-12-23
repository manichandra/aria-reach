import React, { useId, useRef, useState } from 'react';

const LABELS = ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'];

const css = `
.rate{font-family:system-ui,sans-serif;color:#1a1a1a}
.rate-label{display:block;font-weight:600;margin-bottom:6px}
.stars{display:inline-flex;gap:4px}
.star{display:inline-flex;min-width:44px;min-height:44px;align-items:center;justify-content:center;border-radius:4px;cursor:pointer}
.star:focus-visible{outline:3px solid #005fcc;outline-offset:1px}
.status{margin:8px 0 0;font-size:.95rem;color:#444}
`;

function StarIcon({ filled }: { filled: boolean }) {
  const color = filled ? '#8a5a00' : '#6b6b6b';
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" focusable="false">
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StarRating() {
  const [value, setValue] = useState(0); // 0 means no rating yet
  const [hover, setHover] = useState(0);
  const starRefs = useRef<Array<HTMLDivElement | null>>([]);
  const labelId = useId();

  // Radio-group behaviour: arrow keys move focus and select the star.
  const select = (n: number) => {
    setValue(n);
    starRefs.current[n - 1]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, n: number) => {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        select(Math.min(n + 1, 5));
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        select(Math.max(n - 1, 1));
        break;
      case 'Home':
        e.preventDefault();
        select(1);
        break;
      case 'End':
        e.preventDefault();
        select(5);
        break;
      case ' ':
      case 'Enter':
        e.preventDefault();
        setValue(n);
        break;
    }
  };

  const shown = hover || value;

  return (
    <>
      <style>{css}</style>
      <div className="rate">
        <span id={labelId} className="rate-label">
          Your rating
        </span>
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className="stars"
          onMouseLeave={() => setHover(0)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              ref={(el) => {
                starRefs.current[n - 1] = el;
              }}
              role="radio"
              aria-checked={value === n}
              aria-label={LABELS[n - 1]}
              tabIndex={(value || 1) === n ? 0 : -1}
              className="star"
              onClick={() => setValue(n)}
              onMouseEnter={() => setHover(n)}
              onKeyDown={(e) => onKeyDown(e, n)}
            >
              <StarIcon filled={shown >= n} />
            </div>
          ))}
        </div>
        <p className="status">{value ? `${value} of 5 stars selected.` : 'No rating selected.'}</p>
      </div>
    </>
  );
}
