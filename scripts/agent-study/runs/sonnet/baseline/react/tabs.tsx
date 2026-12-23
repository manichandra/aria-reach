import React, { useRef, useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", content: "A high-level summary of the project, its goals and current status." },
  { id: "details", label: "Details", content: "Detailed specifications, requirements, and configuration options live here." },
  { id: "history", label: "History", content: "A chronological log of changes, releases, and past decisions." },
];

export default function Tabs() {
  const [selected, setSelected] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (i: number) => {
    const n = (i + TABS.length) % TABS.length;
    setSelected(n);
    refs.current[n]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(TABS.length - 1); }
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 480, padding: 24 }}>
      <div role="tablist" aria-label="Project information" style={{ display: "flex", borderBottom: "1px solid #ddd" }}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={selected === i}
            aria-controls={`panel-${t.id}`}
            tabIndex={selected === i ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            style={{
              padding: "10px 16px", background: "none", border: "none", cursor: "pointer", fontSize: 14,
              borderBottom: selected === i ? "2px solid #2563eb" : "2px solid transparent",
              color: selected === i ? "#2563eb" : "#444", fontWeight: selected === i ? 600 : 400, marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={selected !== i}
          tabIndex={0}
          style={{ padding: 16, lineHeight: 1.5 }}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
