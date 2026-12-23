import React, { useId, useRef, useState } from "react";

const TABS = [
  { id: "overview", label: "Overview", content: "A summary of the item, its status, and its key attributes." },
  { id: "details", label: "Details", content: "Detailed specifications, configuration values, and metadata." },
  { id: "history", label: "History", content: "A timeline of changes, edits, and events recorded for this item." },
] as const;

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", maxWidth: 520 },
  tablist: {
    display: "flex",
    gap: 4,
    borderBottom: "2px solid #dfe1e2",
    margin: 0,
    padding: 0,
  },
  tab: {
    padding: "10px 16px",
    border: "none",
    borderBottom: "2px solid transparent",
    marginBottom: -2,
    background: "transparent",
    color: "#565c65",
    cursor: "pointer",
    font: "inherit",
  },
  tabSelected: {
    color: "#1a4f9c",
    borderBottomColor: "#1a4f9c",
    fontWeight: 600,
  },
  panel: {
    padding: 16,
    lineHeight: 1.5,
    color: "#1a1a1a",
  },
};

export default function Tabs() {
  const [selected, setSelected] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTab = (index: number) => {
    setSelected(index);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        selectTab((index + 1) % TABS.length);
        break;
      case "ArrowLeft":
        event.preventDefault();
        selectTab((index - 1 + TABS.length) % TABS.length);
        break;
      case "Home":
        event.preventDefault();
        selectTab(0);
        break;
      case "End":
        event.preventDefault();
        selectTab(TABS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div style={styles.root}>
      <div role="tablist" aria-label="Item information" style={styles.tablist}>
        {TABS.map((tab, index) => {
          const isSelected = index === selected;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              style={{ ...styles.tab, ...(isSelected ? styles.tabSelected : {}) }}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {TABS.map((tab, index) => (
        <div
          key={tab.id}
          id={`${baseId}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={index !== selected}
          tabIndex={0}
          style={styles.panel}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
