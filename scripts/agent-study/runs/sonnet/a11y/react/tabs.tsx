import React, { useId, useRef, useState } from "react";

const css = `
.tb-list{display:flex;gap:4px;border-bottom:2px solid #1a1a1a}
.tb-tab{font:inherit;padding:10px 18px;background:#f0f0f0;color:#1a1a1a;border:2px solid transparent;border-bottom:none;border-radius:4px 4px 0 0;cursor:pointer}
.tb-tab[aria-selected="true"]{background:#fff;border-color:#1a1a1a;font-weight:bold;margin-bottom:-2px}
.tb-tab:focus-visible{outline:3px solid #0050d0;outline-offset:-3px}
.tb-panel{padding:16px;color:#1a1a1a}
.tb-panel:focus-visible{outline:3px solid #0050d0}
`;

const TABS = [
  { label: "Overview", body: "A high-level summary of the project and its goals." },
  { label: "Details", body: "Detailed specifications, requirements and configuration." },
  { label: "History", body: "A log of changes made to the project over time." },
];

export default function Tabs() {
  const [sel, setSel] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const go = (i: number) => {
    const n = (i + TABS.length) % TABS.length;
    setSel(n);
    refs.current[n]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(i + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(TABS.length - 1);
    }
  };

  return (
    <div>
      <style>{css}</style>
      <div role="tablist" aria-label="Project information" className="tb-list">
        {TABS.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={sel === i}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={sel === i ? 0 : -1}
            className="tb-tab"
            onClick={() => setSel(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div
          key={t.label}
          role="tabpanel"
          id={`${base}-panel-${i}`}
          aria-labelledby={`${base}-tab-${i}`}
          tabIndex={0}
          hidden={sel !== i}
          className="tb-panel"
        >
          <p>{t.body}</p>
        </div>
      ))}
    </div>
  );
}
