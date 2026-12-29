import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.dp{position:relative;display:inline-block;color:#1a1a1a}
.dp label{display:block;font-weight:600;margin-bottom:4px}
.dp-row{display:flex;gap:6px}
.dp input{font:inherit;padding:8px;border:2px solid #1a1a1a;border-radius:4px;width:150px;background:#fff;color:#1a1a1a}
.dp button{font:inherit;cursor:pointer;background:#fff;color:#1a1a1a;border:2px solid #1a1a1a;border-radius:4px;padding:6px 10px}
.dp button:focus-visible,.dp input:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.dp-pop{position:absolute;top:100%;left:0;margin-top:4px;background:#fff;border:2px solid #1a1a1a;border-radius:6px;padding:12px;z-index:10;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.dp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.dp-head h2{font-size:1rem;margin:0}
.dp table{border-collapse:collapse}
.dp td,.dp th{padding:0;text-align:center}
.dp th{font-size:.8rem;padding:4px}
.dp td button{width:36px;height:36px;border:2px solid transparent;border-radius:4px;padding:0}
.dp td button[aria-selected="true"]{background:#0050d0;color:#fff}
.dp td button.today{border-color:#1a1a1a}
.dp td button:focus-visible{outline:3px solid #0050d0;outline-offset:1px}
.dp .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

export default function DatePicker() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Date | null>(null);
  const [focus, setFocus] = useState<Date>(new Date());
  const [announce, setAnnounce] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const base = useId();
  const today = new Date();

  useEffect(() => {
    if (open) gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [open, focus]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const openPicker = () => {
    setFocus(selected ?? new Date());
    setOpen(true);
  };

  const moveMonth = (n: number) => {
    const d = new Date(focus.getFullYear(), focus.getMonth() + n, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(focus.getDate(), last));
    setFocus(d);
  };

  const pick = (d: Date) => {
    setSelected(d);
    setAnnounce(`Selected ${fmt(d)}`);
    close();
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    let next: Date | null = null;
    switch (e.key) {
      case "ArrowLeft": next = addDays(focus, -1); break;
      case "ArrowRight": next = addDays(focus, 1); break;
      case "ArrowUp": next = addDays(focus, -7); break;
      case "ArrowDown": next = addDays(focus, 7); break;
      case "Home": next = addDays(focus, -focus.getDay()); break;
      case "End": next = addDays(focus, 6 - focus.getDay()); break;
      case "PageUp": e.preventDefault(); moveMonth(e.shiftKey ? -12 : -1); return;
      case "PageDown": e.preventDefault(); moveMonth(e.shiftKey ? 12 : 1); return;
      case "Escape": e.preventDefault(); close(); return;
    }
    if (next) {
      e.preventDefault();
      setFocus(next);
    }
  };

  const y = focus.getFullYear();
  const m = focus.getMonth();
  const first = new Date(y, m, 1);
  const count = new Date(y, m + 1, 0).getDate();
  const cells: (Date | null)[] = Array(first.getDay()).fill(null);
  for (let i = 1; i <= count; i++) cells.push(new Date(y, m, i));
  while (cells.length % 7) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div className="dp" ref={wrapRef}>
      <style>{css}</style>
      <label htmlFor={`${base}-in`}>Date</label>
      <div className="dp-row">
        <input
          id={`${base}-in`}
          readOnly
          value={selected ? fmt(selected) : ""}
          placeholder="No date chosen"
          aria-describedby={`${base}-hint`}
        />
        <button
          ref={triggerRef}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? close(false) : openPicker())}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false" style={{ verticalAlign: "middle" }}>
            <rect x="2" y="3" width="14" height="13" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M2 7h14M6 1v4M12 1v4" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="sr">Choose date{selected ? `, selected ${fmt(selected)}` : ""}</span>
        </button>
      </div>
      <span id={`${base}-hint`} className="sr">Use the button to open a calendar.</span>
      {open && (
        <div
          className="dp-pop"
          role="dialog"
          aria-modal="true"
          aria-label="Choose date"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            if (e.key === "Tab") {
              const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])'));
              const firstEl = f[0];
              const lastEl = f[f.length - 1];
              if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
              else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
            }
          }}
        >
          <div className="dp-head">
            <button aria-label="Previous month" onClick={() => moveMonth(-1)}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M8 1L3 6l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
            <h2 id={`${base}-title`} aria-live="polite">{MONTHS[m]} {y}</h2>
            <button aria-label="Next month" onClick={() => moveMonth(1)}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M4 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
          </div>
          <table role="grid" aria-labelledby={`${base}-title`} ref={gridRef} onKeyDown={onGridKey}>
            <thead>
              <tr>
                {DAYS.map((d) => (
                  <th key={d} scope="col" abbr={d}>{d.slice(0, 2)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((w, wi) => (
                <tr key={wi}>
                  {w.map((d, di) =>
                    d ? (
                      <td key={di}>
                        <button
                          tabIndex={sameDay(d, focus) ? 0 : -1}
                          aria-selected={selected ? sameDay(d, selected) : false}
                          aria-label={`${DAYS[d.getDay()]}, ${fmt(d)}${sameDay(d, today) ? ", today" : ""}`}
                          className={sameDay(d, today) ? "today" : undefined}
                          onClick={() => pick(d)}
                        >
                          {d.getDate()}
                        </button>
                      </td>
                    ) : (
                      <td key={di} />
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="sr" role="status" aria-live="polite">{announce}</div>
    </div>
  );
}
