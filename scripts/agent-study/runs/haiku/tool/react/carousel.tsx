import React, { useId, useState } from "react";

const SLIDES = [
  { title: "Mountain lake", color: "#2e7d32" },
  { title: "City at dusk", color: "#4527a0" },
  { title: "Desert road", color: "#bf360c" },
  { title: "Coastal cliffs", color: "#01579b" },
];

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", width: 420 },
  viewport: { position: "relative", overflow: "hidden", borderRadius: 8, height: 240 },
  slide: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "flex-end",
    padding: 16,
    boxSizing: "border-box",
    color: "#ffffff",
    fontSize: 20,
    fontWeight: 600,
  },
  controls: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  arrow: {
    width: 40,
    height: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #767676",
    borderRadius: "50%",
    background: "#ffffff",
    color: "#1a1a1a",
    cursor: "pointer",
    padding: 0,
  },
  dots: { display: "flex", gap: 8, margin: 0, padding: 0, listStyle: "none" },
  dot: {
    width: 12,
    height: 12,
    borderRadius: "50%",
    border: "1px solid #565c65",
    background: "transparent",
    padding: 0,
    cursor: "pointer",
  },
  dotActive: { background: "#1a4f9c", borderColor: "#1a4f9c" },
};

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  const points = direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points={points} />
    </svg>
  );
}

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const baseId = useId();
  const count = SLIDES.length;

  const goTo = (next: number) => setIndex((next + count) % count);

  return (
    <section aria-roledescription="carousel" aria-label="Featured images" style={styles.root}>
      <div style={styles.viewport} aria-live="polite">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.title}
            id={`${baseId}-slide-${i}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            hidden={i !== index}
            style={{ ...styles.slide, background: slide.color }}
          >
            {slide.title}
          </div>
        ))}
      </div>

      <div style={styles.controls}>
        <button type="button" aria-label="Previous slide" style={styles.arrow} onClick={() => goTo(index - 1)}>
          <ArrowIcon direction="left" />
        </button>

        <ul style={styles.dots} aria-label="Choose slide">
          {SLIDES.map((slide, i) => {
            const isActive = i === index;
            return (
              <li key={slide.title}>
                <button
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-controls={`${baseId}-slide-${i}`}
                  aria-current={isActive ? "true" : undefined}
                  style={{ ...styles.dot, ...(isActive ? styles.dotActive : {}) }}
                  onClick={() => goTo(i)}
                />
              </li>
            );
          })}
        </ul>

        <button type="button" aria-label="Next slide" style={styles.arrow} onClick={() => goTo(index + 1)}>
          <ArrowIcon direction="right" />
        </button>
      </div>
    </section>
  );
}
