import React, { useId, useRef, useState } from "react";

const css = `
.ca{max-width:480px;color:#1a1a1a}
.ca-stage{position:relative}
.ca-slide{height:240px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:bold;color:#fff}
.ca-slide[hidden]{display:none}
.ca-ctrl{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:#1a1a1a;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.ca-prev{left:8px}.ca-next{right:8px}
.ca-ctrl:focus-visible,.ca-dot:focus-visible,.ca-pause:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.ca-dots{display:flex;gap:4px;justify-content:center;margin-top:8px}
.ca-dot{width:24px;height:24px;border:none;background:none;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.ca-dot span{width:14px;height:14px;border-radius:50%;border:2px solid #1a1a1a;background:#fff;display:block}
.ca-dot[aria-selected="true"] span{background:#0050d0;border-color:#0050d0}
`;

const SLIDES = [
  { label: "Mountain", bg: "#1b5e20", alt: "A green mountain landscape" },
  { label: "Ocean", bg: "#0d47a1", alt: "A deep blue ocean" },
  { label: "Desert", bg: "#8d3b00", alt: "An orange desert at sunset" },
  { label: "Forest", bg: "#4a148c", alt: "A purple twilight forest" },
];

export default function Carousel() {
  const [idx, setIdx] = useState(0);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const go = (i: number) => setIdx((i + SLIDES.length) % SLIDES.length);

  const onDotKey = (e: React.KeyboardEvent, i: number) => {
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % SLIDES.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + SLIDES.length) % SLIDES.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = SLIDES.length - 1;
    if (n >= 0) {
      e.preventDefault();
      setIdx(n);
      dotRefs.current[n]?.focus();
    }
  };

  return (
    <section className="ca" aria-roledescription="carousel" aria-label="Featured images">
      <style>{css}</style>
      <div className="ca-stage">
        <div aria-live="polite" aria-atomic="true">
          {SLIDES.map((s, i) => (
            <div
              key={s.label}
              id={`${base}-s-${i}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              className="ca-slide"
              style={{ background: s.bg }}
              hidden={i !== idx}
            >
              <span role="img" aria-label={s.alt}>{s.label}</span>
            </div>
          ))}
        </div>
        <button className="ca-ctrl ca-prev" aria-label="Previous slide" onClick={() => go(idx - 1)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M11 3L5 9l6 6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
        <button className="ca-ctrl ca-next" aria-label="Next slide" onClick={() => go(idx + 1)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
            <path d="M7 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        </button>
      </div>
      <div className="ca-dots" role="tablist" aria-label="Choose slide">
        {SLIDES.map((s, i) => (
          <button
            key={s.label}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            role="tab"
            aria-selected={idx === i}
            aria-controls={`${base}-s-${i}`}
            aria-label={`Slide ${i + 1}: ${s.label}`}
            tabIndex={idx === i ? 0 : -1}
            className="ca-dot"
            onClick={() => setIdx(i)}
            onKeyDown={(e) => onDotKey(e, i)}
          >
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
