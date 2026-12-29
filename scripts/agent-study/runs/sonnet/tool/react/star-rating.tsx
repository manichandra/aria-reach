import React, { useId, useState } from "react";

const LABELS = ["1 star", "2 stars", "3 stars", "4 stars", "5 stars"];

export default function StarRating() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const name = useId();
  const shown = hover || rating;

  return (
    <fieldset className="sr-set">
      <style>{css}</style>
      <legend className="sr-legend">Rate this product</legend>
      <div className="sr-stars" onMouseLeave={() => setHover(0)}>
        {LABELS.map((label, i) => {
          const value = i + 1;
          const id = `${name}-${value}`;
          return (
            <span key={value} className="sr-star-wrap" onMouseEnter={() => setHover(value)}>
              <input
                type="radio"
                id={id}
                name={name}
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-input"
              />
              <label htmlFor={id} className="sr-label">
                <span className="sr-visually-hidden">{label}</span>
                <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path
                    d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"
                    fill={value <= shown ? "#b45309" : "none"}
                    stroke="#b45309"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </label>
            </span>
          );
        })}
      </div>
      <p role="status" className="sr-status">
        {rating ? `You rated ${rating} out of 5` : "No rating yet"}
      </p>
    </fieldset>
  );
}

const css = `
.sr-set { border: 0; margin: 0; padding: 0; color: #111827; }
.sr-legend { font-weight: 600; margin-bottom: 6px; padding: 0; }
.sr-stars { display: inline-flex; }
.sr-star-wrap { position: relative; display: inline-block; }
.sr-input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
.sr-label { display: inline-block; padding: 2px; cursor: pointer; line-height: 0; border-radius: 4px; }
.sr-input:focus-visible + .sr-label { outline: 3px solid #1d4ed8; outline-offset: 1px; }
.sr-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sr-status { margin: 6px 0 0; font-size: 0.9rem; }
`;
