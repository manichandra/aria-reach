import React, { useId, useRef, useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", content: "A high-level summary of the project and its goals." },
  { id: "details", label: "Details", content: "Specifications, requirements and technical notes live here." },
  { id: "history", label: "History", content: "A chronological log of changes made to this project." },
];

export default function Tabs() {
  const [selected, setSelected] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const move = (index: number) => {
    const next = (index + TABS.length) % TABS.length;
    setSelected(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      move(selected + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      move(selected - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(TABS.length - 1);
    }
  };

  return (
    <div className="tb-root">
      <style>{css}</style>
      <div role="tablist" aria-label="Project information" className="tb-list" onKeyDown={onKeyDown}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={selected === i}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={selected === i ? 0 : -1}
            className="tb-tab"
            onClick={() => setSelected(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${base}-panel-${t.id}`}
          aria-labelledby={`${base}-tab-${t.id}`}
          hidden={selected !== i}
          tabIndex={0}
          className="tb-panel"
        >
          <p>{t.content}</p>
        </div>
      ))}
    </div>
  );
}

const css = `
.tb-root { max-width: 480px; }
.tb-list { display: flex; border-bottom: 2px solid #9ca3af; }
.tb-tab { font: inherit; padding: 10px 18px; border: 0; background: transparent; color: #374151; cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; }
.tb-tab[aria-selected="true"] { color: #1d4ed8; border-bottom-color: #1d4ed8; font-weight: 600; }
.tb-tab:focus-visible, .tb-panel:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.tb-panel { padding: 16px 4px; color: #111827; }
`;
