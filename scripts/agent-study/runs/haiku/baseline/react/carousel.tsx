import React, { useState } from "react";

const SLIDES = [
  { title: "Mountain Lake", color: "#4a90a4" },
  { title: "Forest Trail", color: "#5b8c5a" },
  { title: "Desert Dunes", color: "#c9a66b" },
  { title: "City Skyline", color: "#6b7bb5" },
];

const styles: Record<string, React.CSSProperties> = {
  root: { position: "relative", width: 480, fontFamily: "system-ui, sans-serif" },
  viewport: { position: "relative", height: 280, borderRadius: 8, overflow: "hidden" },
  slide: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: 24,
    fontWeight: 600,
    transition: "opacity 0.4s",
  },
  arrow: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "none",
    background: "rgba(255,255,255,0.85)",
    color: "#222",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  dots: { display: "flex", justifyContent: "center", gap: 8, marginTop: 12 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    border: "none",
    padding: 0,
    background: "#bbb",
    cursor: "pointer",
  },
  dotActive: { background: "#1a56db" },
};

function Chevron({ direction }: { direction: "left" | "right" }) {
  const d = direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const count = SLIDES.length;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  return (
    <section aria-roledescription="carousel" aria-label="Featured images" style={styles.root}>
      <div style={styles.viewport} aria-live="polite">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            aria-hidden={i !== index}
            style={{
              ...styles.slide,
              background: slide.color,
              opacity: i === index ? 1 : 0,
              pointerEvents: i === index ? "auto" : "none",
            }}
          >
            {slide.title}
          </div>
        ))}

        <button
          type="button"
          aria-label="Previous slide"
          onClick={prev}
          style={{ ...styles.arrow, left: 10 }}
        >
          <Chevron direction="left" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={next}
          style={{ ...styles.arrow, right: 10 }}
        >
          <Chevron direction="right" />
        </button>
      </div>

      <div style={styles.dots}>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            style={{ ...styles.dot, ...(i === index ? styles.dotActive : {}) }}
          />
        ))}
      </div>
    </section>
  );
}
