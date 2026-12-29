import React, { useMemo, useRef, useState } from "react";

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas",
  "Kentucky", "Louisiana", "Maine", "Maryland",
];

export default function Combobox() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => STATES.filter((s) => s.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  const choose = (s: string) => {
    setSelected(s);
    setQuery(s);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      if (open && filtered[active]) { e.preventDefault(); choose(filtered[active]); }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 320, position: "relative" }}>
      <label htmlFor="cb-input" style={{ display: "block", marginBottom: 4, fontSize: 14 }}>State</label>
      <input
        ref={inputRef}
        id="cb-input"
        role="combobox"
        aria-expanded={open}
        aria-controls="cb-list"
        aria-autocomplete="list"
        aria-activedescendant={open && filtered[active] ? `cb-opt-${active}` : undefined}
        value={query}
        placeholder="Type a US state"
        autoComplete="off"
        onChange={(e) => { setQuery(e.target.value); setSelected(null); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: 14, border: "1px solid #bbb", borderRadius: 6 }}
      />
      {open && (
        <ul
          id="cb-list"
          role="listbox"
          style={{
            position: "absolute", left: 24, right: 24, margin: 0, padding: 0, listStyle: "none",
            background: "#fff", border: "1px solid #ddd", borderRadius: 6, maxHeight: 200, overflowY: "auto",
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)", zIndex: 10,
          }}
        >
          {filtered.length === 0 && <li role="option" aria-disabled="true" aria-selected="false" style={{ padding: "8px 10px", color: "#777" }}>No matches</li>}
          {filtered.map((s, i) => (
            <li
              key={s}
              id={`cb-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); choose(s); }}
              onMouseEnter={() => setActive(i)}
              style={{ padding: "8px 10px", cursor: "pointer", background: i === active ? "#eef2ff" : "transparent" }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
      <p aria-live="polite" style={{ fontSize: 13, color: "#555" }}>{selected ? `Selected: ${selected}` : ""}</p>
    </div>
  );
}
