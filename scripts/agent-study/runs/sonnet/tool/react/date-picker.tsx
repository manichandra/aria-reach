import React, { useEffect, useId, useRef, useState } from "react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function DatePicker() {
  const today = new Date();
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date | null>(null);
  const [focusDate, setFocusDate] = useState(today);
  const [shouldFocus, setShouldFocus] = useState(false);
  const gridRef = useRef<HTMLTableElement>(null);
  const headingId = useId();

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  useEffect(() => {
    if (!shouldFocus) return;
    gridRef.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
    setShouldFocus(false);
  }, [shouldFocus, focusDate]);

  const goTo = (d: Date) => {
    setFocusDate(d);
    setView(new Date(d.getFullYear(), d.getMonth(), 1));
    setShouldFocus(true);
  };

  const shiftMonth = (delta: number) => {
    const nv = new Date(year, month + delta, 1);
    setView(nv);
    setFocusDate(new Date(nv.getFullYear(), nv.getMonth(), 1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const d = focusDate;
    let next: Date | null = null;
    if (e.key === "ArrowLeft") next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
    else if (e.key === "ArrowRight") next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    else if (e.key === "ArrowUp") next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7);
    else if (e.key === "ArrowDown") next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7);
    else if (e.key === "PageUp") next = new Date(d.getFullYear(), d.getMonth() - 1, d.getDate());
    else if (e.key === "PageDown") next = new Date(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (next) {
      e.preventDefault();
      goTo(next);
    }
  };

  const inView = sameDay(new Date(focusDate.getFullYear(), focusDate.getMonth(), 1), view);
  const tabDay = inView ? focusDate.getDate() : 1;

  return (
    <div className="dp-root">
      <style>{css}</style>
      <div role="group" aria-labelledby={headingId} className="dp-cal">
        <div className="dp-head">
          <button type="button" className="dp-nav" aria-label="Previous month" onClick={() => shiftMonth(-1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <h2 id={headingId} className="dp-title" aria-live="polite">
            {MONTHS[month]} {year}
          </h2>
          <button type="button" className="dp-nav" aria-label="Next month" onClick={() => shiftMonth(1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <table ref={gridRef} role="grid" aria-labelledby={headingId} className="dp-grid" onKeyDown={onKeyDown}>
          <thead>
            <tr>
              {DOW.map((d, i) => (
                <th key={d} scope="col" abbr={DOW_FULL[i]} className="dp-dow">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((w, wi) => (
              <tr key={wi}>
                {w.map((day, di) => {
                  if (day === null) return <td key={di} />;
                  const date = new Date(year, month, day);
                  const isSel = selected !== null && sameDay(selected, date);
                  const isToday = sameDay(today, date);
                  return (
                    <td key={di} role="gridcell" aria-selected={isSel}>
                      <button
                        type="button"
                        tabIndex={day === tabDay ? 0 : -1}
                        className={`dp-day${isSel ? " dp-sel" : ""}${isToday ? " dp-today" : ""}`}
                        aria-label={`${MONTHS[month]} ${day}, ${year}${isToday ? ", today" : ""}`}
                        onClick={() => {
                          setSelected(date);
                          setFocusDate(date);
                        }}
                      >
                        {day}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className="dp-status">
        {selected ? `Selected date: ${MONTHS[selected.getMonth()]} ${selected.getDate()}, ${selected.getFullYear()}` : "No date selected"}
      </p>
    </div>
  );
}

const css = `
.dp-root { display: inline-block; color: #111827; }
.dp-cal { border: 1px solid #9ca3af; border-radius: 8px; padding: 12px; background: #fff; }
.dp-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.dp-title { margin: 0; font-size: 1rem; }
.dp-nav { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 1px solid #4b5563; border-radius: 6px; background: #fff; color: #111827; cursor: pointer; }
.dp-grid { border-collapse: collapse; }
.dp-dow { padding: 4px; font-size: 0.8rem; color: #374151; font-weight: 600; }
.dp-day { width: 36px; height: 36px; border: 1px solid transparent; border-radius: 50%; background: transparent; font: inherit; color: #111827; cursor: pointer; }
.dp-day:hover { background: #e5e7eb; }
.dp-today { border-color: #4b5563; }
.dp-sel, .dp-sel:hover { background: #1d4ed8; color: #fff; }
.dp-nav:focus-visible, .dp-day:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.dp-status { margin: 8px 0 0; font-size: 0.9rem; }
`;
