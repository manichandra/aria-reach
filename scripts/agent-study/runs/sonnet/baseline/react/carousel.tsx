import React, { useState } from "react";

const SLIDES = [
  { color: "#3b82f6", title: "Mountain sunrise" },
  { color: "#10b981", title: "Forest trail" },
  { color: "#f59e0b", title: "Desert dunes" },
  { color: "#ec4899", title: "City at dusk" },
];

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const n = SLIDES.length;

  const prev = () => setIndex((i) => (i - 1 + n) % n);
  const next = () => setIndex((i) => (i + 1) % n);

  const arrow: React.CSSProperties = {
    position: "absolute", top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%",
    border: "none", background: "rgba(255,255,255,0.85)", cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center",
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Photo gallery"
      style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 480 }}
    >
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 10 }}>
        <div style={{ display: "flex", transform: `translateX(-${index * 100}%)`, transition: "transform 0.4s ease" }}>
          {SLIDES.map((s, i) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== index}
              style={{
                flex: "0 0 100%", height: 240, background: s.color, color: "#fff", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 600,
              }}
            >
              {s.title}
            </div>
          ))}
        </div>
        <button aria-label="Previous slide" onClick={prev} style={{ ...arrow, left: 8 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button aria-label="Next slide" onClick={next} style={{ ...arrow, right: 8 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            style={{
              width: 10, height: 10, borderRadius: "50%", border: "none", padding: 0, cursor: "pointer",
              background: i === index ? "#2563eb" : "#cbd5e1",
            }}
          />
        ))}
      </div>
      <p aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Slide {index + 1} of {n}
      </p>
    </section>
  );
}
