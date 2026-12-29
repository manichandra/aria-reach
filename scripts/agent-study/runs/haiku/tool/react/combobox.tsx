import React, { useId, useMemo, useRef, useState } from "react";

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
];

const styles: Record<string, React.CSSProperties> = {
  root: { position: "relative", fontFamily: "system-ui, sans-serif", width: 280 },
  label: { display: "block", marginBottom: 6, fontWeight: 600 },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "8px 10px",
    border: "1px solid #565c65",
    borderRadius: 4,
    font: "inherit",
  },
  listbox: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    margin: "4px 0 0",
    padding: 4,
    listStyle: "none",
    maxHeight: 220,
    overflowY: "auto",
    background: "#ffffff",
    border: "1px solid #c6c6c6",
    borderRadius: 4,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    zIndex: 5,
  },
  option: { padding: "6px 10px", borderRadius: 3, cursor: "pointer" },
  optionActive: { background: "#d9e8fb" },
  empty: { padding: "6px 10px", color: "#565c65" },
  status: { marginTop: 10, fontSize: 14 },
};

export default function Combobox() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return US_STATES;
    return US_STATES.filter((state) => state.toLowerCase().includes(term));
  }, [query]);

  const choose = (state: string) => {
    setSelected(state);
    setQuery(state);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setSelected(null);
    setIsOpen(true);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setIsOpen(true);
        if (matches.length > 0) setActiveIndex((i) => (i + 1) % matches.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (matches.length > 0) {
          setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1));
        }
        break;
      case "Enter":
        if (isOpen && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault();
          choose(matches[activeIndex]);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          setIsOpen(false);
          setActiveIndex(-1);
        }
        break;
      default:
        break;
    }
  };

  const activeId =
    isOpen && activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined;

  return (
    <div style={styles.root}>
      <label htmlFor={`${baseId}-input`} style={styles.label}>
        State
      </label>
      <input
        ref={inputRef}
        id={`${baseId}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeId}
        value={query}
        style={styles.input}
        onChange={handleChange}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setIsOpen(false);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
      />

      {isOpen && (
        <ul id={listboxId} role="listbox" aria-label="US states" style={styles.listbox}>
          {matches.length === 0 ? (
            <li role="presentation" style={styles.empty}>
              No matching states
            </li>
          ) : (
            matches.map((state, index) => (
              <li
                key={state}
                id={`${baseId}-option-${index}`}
                role="option"
                aria-selected={selected === state}
                style={{
                  ...styles.option,
                  ...(index === activeIndex ? styles.optionActive : {}),
                }}
                onMouseDown={(event) => {
                  // Prevent input blur so the click registers before the list closes.
                  event.preventDefault();
                  choose(state);
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                {state}
              </li>
            ))
          )}
        </ul>
      )}

      <p role="status" style={styles.status}>
        {selected ? `Selected: ${selected}` : `${matches.length} states match`}
      </p>
    </div>
  );
}
