import React, { useEffect, useId, useMemo, useRef, useState } from "react";

const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland",
];

const css = `
.cb{position:relative;max-width:300px;color:#1a1a1a}
.cb label{display:block;font-weight:600;margin-bottom:4px}
.cb input{font:inherit;width:100%;box-sizing:border-box;padding:8px;border:2px solid #1a1a1a;border-radius:4px;background:#fff;color:#1a1a1a}
.cb input:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.cb ul{position:absolute;left:0;right:0;margin:2px 0 0;padding:0;list-style:none;background:#fff;border:1px solid #1a1a1a;border-radius:4px;max-height:200px;overflow:auto;z-index:10}
.cb li{padding:8px}
.cb li[aria-selected="true"]{background:#0050d0;color:#fff}
.cb .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;

export default function Combobox() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const base = useId();
  const listId = `${base}-list`;

  const results = useMemo(
    () => STATES.filter((s) => s.toLowerCase().startsWith(value.trim().toLowerCase())),
    [value]
  );

  useEffect(() => {
    if (active >= 0) document.getElementById(`${base}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, base]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const select = (s: string) => {
    setValue(s);
    setOpen(false);
    setActive(-1);
    inputRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (results.length) setActive((a) => (a + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (results.length) setActive((a) => (a <= 0 ? results.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      if (open && active >= 0 && results[active]) {
        e.preventDefault();
        select(results[active]);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      } else {
        setValue("");
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const showList = open && results.length > 0;

  return (
    <div className="cb" ref={wrapRef}>
      <style>{css}</style>
      <label htmlFor={`${base}-input`}>State</label>
      <input
        ref={inputRef}
        id={`${base}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && active >= 0 ? `${base}-opt-${active}` : undefined}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKey}
      />
      <ul id={listId} role="listbox" aria-label="States" hidden={!showList} style={showList ? undefined : { display: "none" }}>
        {results.map((s, i) => (
          <li
            key={s}
            id={`${base}-opt-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => select(s)}
            onMouseEnter={() => setActive(i)}
          >
            {s}
          </li>
        ))}
      </ul>
      <div className="sr" role="status" aria-live="polite">
        {open ? (results.length ? `${results.length} suggestions available` : "No matches") : ""}
      </div>
    </div>
  );
}
