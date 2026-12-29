import React, { useId, useMemo, useRef, useState } from "react";

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
];

export default function Combobox() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const base = useId();
  const listId = `${base}-list`;

  const filtered = useMemo(
    () => STATES.filter((s) => s.toLowerCase().includes(value.trim().toLowerCase())),
    [value]
  );

  const choose = (s: string) => {
    setValue(s);
    setSelected(s);
    setOpen(false);
    setActive(-1);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((a) => (filtered.length ? (a + 1) % filtered.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((a) => (filtered.length ? (a - 1 + filtered.length) % filtered.length : -1));
    } else if (e.key === "Enter") {
      if (open && active >= 0 && filtered[active]) {
        e.preventDefault();
        choose(filtered[active]);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    }
  };

  return (
    <div className="cb-root">
      <style>{css}</style>
      <label htmlFor={`${base}-input`} className="cb-label">State</label>
      <div className="cb-field">
        <input
          ref={inputRef}
          id={`${base}-input`}
          type="text"
          role="combobox"
          className="cb-input"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? `${base}-opt-${active}` : undefined}
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSelected("");
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label="US states"
          className="cb-list"
          hidden={!open || filtered.length === 0}
        >
          {filtered.map((s, i) => (
            <li
              key={s}
              id={`${base}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? "cb-opt cb-active" : "cb-opt"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(s)}
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="cb-status">
        {open ? `${filtered.length} ${filtered.length === 1 ? "result" : "results"} available` : ""}
        {selected ? `Selected: ${selected}` : ""}
      </p>
    </div>
  );
}

const css = `
.cb-root { max-width: 300px; color: #111827; }
.cb-label { display: block; font-weight: 600; margin-bottom: 4px; }
.cb-field { position: relative; }
.cb-input { width: 100%; box-sizing: border-box; font: inherit; padding: 8px 10px; border: 1px solid #4b5563; border-radius: 6px; }
.cb-input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.cb-list { position: absolute; left: 0; right: 0; top: 100%; margin: 4px 0 0; padding: 4px; list-style: none; max-height: 200px; overflow-y: auto; background: #fff; border: 1px solid #9ca3af; border-radius: 6px; box-shadow: 0 6px 18px rgba(0,0,0,0.15); z-index: 10; }
.cb-opt { padding: 6px 10px; border-radius: 4px; cursor: pointer; }
.cb-opt:hover { background: #e5e7eb; }
.cb-active { background: #1d4ed8; color: #fff; }
.cb-active:hover { background: #1d4ed8; }
.cb-status { margin: 6px 0 0; min-height: 1.2em; color: #374151; font-size: 0.875rem; }
`;
