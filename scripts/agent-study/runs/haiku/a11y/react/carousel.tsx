import React, { useState } from 'react';

const SLIDES = [
  {
    title: 'Mountain lake at dawn',
    background: '#2b6cb0',
    sun: '#f6e05e',
    ground: 'M0 130 L70 70 L120 110 L180 50 L240 100 L300 60 L300 180 L0 180Z',
  },
  {
    title: 'Forest trail in autumn',
    background: '#9c4221',
    sun: '#fbd38d',
    ground: 'M0 150 Q80 90 150 140 T300 120 L300 180 L0 180Z',
  },
  {
    title: 'Coastline at dusk',
    background: '#553c9a',
    sun: '#fc8181',
    ground: 'M0 120 L90 100 L160 130 L220 95 L300 125 L300 180 L0 180Z',
  },
];

const css = `
.car{font-family:system-ui,sans-serif;color:#1a1a1a;max-width:420px}
.stage{display:flex;align-items:center;gap:8px}
.arrow{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:44px;height:44px;border:2px solid #595959;border-radius:50%;background:#fff;color:#1a1a1a;cursor:pointer}
.arrow:focus-visible,.dot:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.slides{flex:1;min-width:0}
.art{display:block;width:100%;height:auto;border-radius:6px}
.dots{display:flex;justify-content:center;gap:4px;margin-top:12px}
.dot{width:24px;height:24px;padding:0;border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.dot::before{content:"";display:block;width:12px;height:12px;border-radius:50%;background:#767676}
.dot[aria-current="true"]::before{background:#0b5394;transform:scale(1.2)}
`;

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  const d = direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6';
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const total = SLIDES.length;
  const go = (i: number) => setIndex((i + total) % total);

  return (
    <>
      <style>{css}</style>
      <section aria-roledescription="carousel" aria-label="Featured photos" className="car">
        <div className="stage">
          <button type="button" className="arrow" aria-label="Previous slide" onClick={() => go(index - 1)}>
            <Chevron direction="left" />
          </button>

          <div className="slides">
            {SLIDES.map((s, i) => (
              <div
                key={s.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
                hidden={i !== index}
              >
                <svg role="img" aria-label={s.title} viewBox="0 0 300 180" className="art">
                  <rect width="300" height="180" fill={s.background} />
                  <circle cx="230" cy="50" r="22" fill={s.sun} />
                  <path d={s.ground} fill="#1a202c" opacity="0.85" />
                </svg>
              </div>
            ))}
          </div>

          <button type="button" className="arrow" aria-label="Next slide" onClick={() => go(index + 1)}>
            <Chevron direction="right" />
          </button>
        </div>

        <div className="dots">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              className="dot"
              aria-label={`Show slide ${i + 1}: ${s.title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </section>
    </>
  );
}
