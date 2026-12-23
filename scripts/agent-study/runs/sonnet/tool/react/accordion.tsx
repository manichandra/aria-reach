import React, { useId, useState } from "react";

const FAQ = [
  { q: "What is your return policy?", a: "You can return any item within 30 days of purchase for a full refund." },
  { q: "How long does shipping take?", a: "Standard shipping takes 3 to 5 business days within the country." },
  { q: "Do you offer customer support?", a: "Yes, our support team is available 24/7 via chat and email." },
];

export default function Accordion() {
  const [openIdx, setOpenIdx] = useState<Set<number>>(new Set());
  const base = useId();

  const toggle = (i: number) => {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div className="ac-root">
      <style>{css}</style>
      <h2 className="ac-heading">Frequently asked questions</h2>
      {FAQ.map((item, i) => {
        const open = openIdx.has(i);
        return (
          <div key={item.q} className="ac-item">
            <h3 className="ac-h">
              <button
                type="button"
                id={`${base}-btn-${i}`}
                className="ac-btn"
                aria-expanded={open}
                aria-controls={`${base}-panel-${i}`}
                onClick={() => toggle(i)}
              >
                <span>{item.q}</span>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false" className={open ? "ac-chev ac-open" : "ac-chev"}>
                  <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </h3>
            <div
              id={`${base}-panel-${i}`}
              role="region"
              aria-labelledby={`${base}-btn-${i}`}
              hidden={!open}
              className="ac-panel"
            >
              <p>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const css = `
.ac-root { max-width: 480px; color: #111827; }
.ac-heading { font-size: 1.25rem; margin: 0 0 12px; }
.ac-item { border-bottom: 1px solid #9ca3af; }
.ac-h { margin: 0; }
.ac-btn { width: 100%; display: flex; justify-content: space-between; align-items: center; font: inherit; font-weight: 600; text-align: left; padding: 14px 4px; border: 0; background: transparent; color: inherit; cursor: pointer; }
.ac-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.ac-chev { transition: transform 0.2s; }
.ac-open { transform: rotate(180deg); }
.ac-panel { padding: 0 4px 14px; }
.ac-panel p { margin: 0; }
@media (prefers-reduced-motion: reduce) { .ac-chev { transition: none; } }
`;
