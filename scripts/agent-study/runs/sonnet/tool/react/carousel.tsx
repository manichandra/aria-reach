import React, { useState } from "react";

const SLIDES = [
  { color: "#1e3a8a", title: "Mountain sunrise" },
  { color: "#065f46", title: "Forest trail" },
  { color: "#7c2d12", title: "Desert dunes" },
  { color: "#581c87", title: "Evening sky" },
];

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const count = SLIDES.length;

  return (
    <section aria-roledescription="carousel" aria-label="Photo gallery" className="ca-root">
      <style>{css}</style>
      <div className="ca-stage">
        <button
          type="button"
          className="ca-nav ca-prev"
          aria-label="Previous slide"
          onClick={() => setIndex((i) => (i - 1 + count) % count)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M12 4L6 10l6 6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
        <div aria-live="polite" className="ca-slides">
          {SLIDES.map((s, i) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              hidden={i !== index}
              className="ca-slide"
              style={{ background: s.color }}
            >
              <svg viewBox="0 0 200 100" role="img" aria-label={s.title} className="ca-img">
                <circle cx="150" cy="30" r="14" fill="#fde68a" />
                <path d="M0 100L60 40l40 40 30-25 70 45z" fill="rgba(255,255,255,0.35)" />
              </svg>
              <p className="ca-caption">{s.title}</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="ca-nav ca-next"
          aria-label="Next slide"
          onClick={() => setIndex((i) => (i + 1) % count)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M8 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
      </div>
      <div className="ca-dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={i === index ? "ca-dot ca-dot-active" : "ca-dot"}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}

const css = `
.ca-root { max-width: 420px; }
.ca-stage { position: relative; }
.ca-slides { border-radius: 10px; overflow: hidden; }
.ca-slide { position: relative; height: 220px; color: #fff; }
.ca-img { width: 100%; height: 100%; display: block; }
.ca-caption { position: absolute; left: 12px; bottom: 8px; margin: 0; font-weight: 700; text-shadow: 0 1px 3px rgba(0,0,0,0.6); }
.ca-nav { position: absolute; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff; color: #111827; cursor: pointer; z-index: 2; box-shadow: 0 1px 4px rgba(0,0,0,0.4); }
.ca-prev { left: 8px; }
.ca-next { right: 8px; }
.ca-dots { display: flex; justify-content: center; gap: 4px; margin-top: 8px; }
.ca-dot { width: 24px; height: 24px; padding: 0; border: 0; background: transparent; cursor: pointer; position: relative; }
.ca-dot::after { content: ""; position: absolute; top: 7px; left: 7px; width: 10px; height: 10px; border-radius: 50%; border: 2px solid #374151; background: #fff; box-sizing: border-box; }
.ca-dot-active::after { background: #1d4ed8; border-color: #1d4ed8; }
.ca-nav:focus-visible, .ca-dot:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
`;
