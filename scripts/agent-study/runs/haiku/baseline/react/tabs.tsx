import React, { useRef, useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", content: "A high-level summary of the item and its current status." },
  { id: "details", label: "Details", content: "Detailed specifications, dimensions, and configuration options." },
  { id: "history", label: "History", content: "A log of changes, updates, and past activity for this item." },
];

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", maxWidth: 520 },
  tablist: {
    display: "flex",
    borderBottom: "1px solid #ddd",
    gap: 4,
  },
  tab: {
    padding: "10px 16px",
    background: "none",
    border: "none",
    borderBottom: "2px solid transparent",
    cursor: "pointer",
    fontSize: 15,
    color: "#555",
    marginBottom: -1,
  },
  tabActive: {
    color: "#1a56db",
    borderBottom: "2px solid #1a56db",
    fontWeight: 600,
  },
  panel: { padding: 16, fontSize: 15, lineHeight: 1.6, color: "#333" },
};

export default function Tabs() {
  const [active, setActive] = useState(TABS[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TABS.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setActive(TABS[next].id);
      tabRefs.current[next]?.focus();
    }
  };

  const current = TABS.find((t) => t.id === active)!;

  return (
    <div style={styles.root}>
      <div role="tablist" aria-label="Item information" style={styles.tablist}>
        {TABS.map((tab, i) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              style={{ ...styles.tab, ...(selected ? styles.tabActive : {}) }}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
        style={styles.panel}
      >
        {current.content}
      </div>
    </div>
  );
}
