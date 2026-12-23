import React, { useId, useRef, useState } from "react";

const css = `
.ac{max-width:560px;color:#1a1a1a}
.ac h3{margin:0;border-top:1px solid #767676}
.ac-btn{font:inherit;font-weight:600;width:100%;text-align:left;padding:14px 8px;background:#fff;color:#1a1a1a;border:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center}
.ac-btn:focus-visible{outline:3px solid #0050d0;outline-offset:-3px}
.ac-btn svg{transition:transform .2s}
.ac-btn[aria-expanded="true"] svg{transform:rotate(180deg)}
.ac-panel{padding:0 8px 14px}
.ac-panel[hidden]{display:none}
@media (prefers-reduced-motion:reduce){.ac-btn svg{transition:none}}
`;

const ITEMS = [
  { q: "What is your return policy?", a: "You can return any item within 30 days of purchase for a full refund." },
  { q: "How long does shipping take?", a: "Standard shipping takes 3 to 5 business days within the country." },
  { q: "Do you offer customer support?", a: "Yes, our support team is available by email and chat every day." },
];

export default function Accordion() {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const toggle = (i: number) => {
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let t = -1;
    if (e.key === "ArrowDown") t = (i + 1) % ITEMS.length;
    else if (e.key === "ArrowUp") t = (i - 1 + ITEMS.length) % ITEMS.length;
    else if (e.key === "Home") t = 0;
    else if (e.key === "End") t = ITEMS.length - 1;
    if (t >= 0) {
      e.preventDefault();
      refs.current[t]?.focus();
    }
  };

  return (
    <div className="ac">
      <style>{css}</style>
      {ITEMS.map((it, i) => {
        const isOpen = open.has(i);
        return (
          <div key={it.q}>
            <h3>
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                id={`${base}-h-${i}`}
                className="ac-btn"
                aria-expanded={isOpen}
                aria-controls={`${base}-p-${i}`}
                onClick={() => toggle(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {it.q}
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </h3>
            <div
              id={`${base}-p-${i}`}
              role="region"
              aria-labelledby={`${base}-h-${i}`}
              className="ac-panel"
              hidden={!isOpen}
            >
              <p>{it.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
