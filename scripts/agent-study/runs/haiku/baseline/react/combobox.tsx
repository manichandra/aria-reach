import React, { useMemo, useRef, useState } from "react";

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
];

const styles: Record<string, React.CSSProperties> = {
  root: { position: "relative", width: 300, fontFamily: "system-ui, sans-serif" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    fontSize: 15,
    border: "1px solid #aaa",
    borderRadius: 6,
  },
  list: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    margin: "4px 0 0",
    padding: 4,
    listStyle: "none",
    maxHeight: 240,
    overflowY: "auto",
    background: "#fff",
    border: "1px solid #ccc",
    borderRadius: 6,
    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
    zIndex: 10,
  },
  option: { padding: "8px 10px", borderRadius: 4, cursor: "pointer", fontSize: 15 },
  optionActive: { background: "#e8f0fe" },
  empty: { padding: "8px 10px", color: "#777", fontSize: 14 },
};

export default function Combobox() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(
    () => STATES.filter((s) => s.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  const pick = (state: string) => {
    setSelected(state);
    setQuery(state);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && matches[activeIndex]) {
      e.preventDefault();
      pick(matches[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div style={styles.root}>
      <label htmlFor="state-combobox" style={{ display: "block", marginBottom: 6, fontSize: 14 }}>
        State
      </label>
      <input
        ref={inputRef}
        id="state-combobox"
        role="combobox"
        aria-expanded={open}
        aria-controls="state-listbox"
        aria-autocomplete="list"
        aria-activedescendant={open && matches[activeIndex] ? `state-opt-${activeIndex}` : undefined}
        autoComplete="off"
        style={styles.input}
        value={query}
        placeholder="Start typing a state"
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected(null);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />

      {open && (
        <ul id="state-listbox" role="listbox" style={styles.list}>
          {matches.length === 0 && <li style={styles.empty}>No matching states</li>}
          {matches.map((state, i) => (
            <li
              key={state}
              id={`state-opt-${i}`}
              role="option"
              aria-selected={selected === state}
              style={{
                ...styles.option,
                ...(i === activeIndex ? styles.optionActive : {}),
              }}
              onMouseDown={(e) => {
                // Prevent input blur so the click registers before the list closes.
                e.preventDefault();
                pick(state);
              }}
              onMouseEnter={() => setActiveIndex(i)}
            >
              {state}
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <p style={{ marginTop: 10, fontSize: 14 }}>Selected: {selected}</p>
      )}
    </div>
  );
}
