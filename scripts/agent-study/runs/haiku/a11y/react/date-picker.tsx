import React, { useEffect, useId, useRef, useState } from 'react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const css = `
.dp{font-family:system-ui,sans-serif;color:#1a1a1a;width:320px;border:1px solid #767676;border-radius:8px;padding:12px;background:#fff}
.hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.hdr h2{font-size:1rem;margin:0}
.nav{min-width:44px;min-height:44px;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a;cursor:pointer;font:inherit}
.nav:focus-visible,.cell:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
.grid{display:grid;grid-template-rows:auto;gap:2px}
.row{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.wd{text-align:center;font-size:.8rem;font-weight:600;color:#444;padding:4px 0}
.cell{display:flex;align-items:center;justify-content:center;min-height:40px;border-radius:4px;cursor:pointer;user-select:none}
.cell.out{color:#595959}
.cell:hover{background:#e8f0fe}
.cell[aria-selected="true"]{background:#0b5394;color:#fff}
.cell.today{font-weight:700;text-decoration:underline}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.picked{font-family:system-ui,sans-serif;margin:12px 0 0}
`;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), lastDay));
  return target;
};

const fullDate = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

export default function DatePicker() {
  const now = new Date();
  const [focused, setFocused] = useState(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  const [selected, setSelected] = useState<Date | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldMoveFocus = useRef(false);
  const baseId = useId();
  const headingId = `${baseId}-heading`;

  // After keyboard navigation changes the focused date, move DOM focus to the matching cell.
  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[data-focus="true"]')?.focus();
  }, [focused]);

  const year = focused.getFullYear();
  const month = focused.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const leadingDays = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Date[] = [];
  for (let i = leadingDays; i > 0; i--) cells.push(addDays(firstOfMonth, -i));
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(addDays(cells[cells.length - 1], 1));

  const weeks: Date[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const pickDate = (d: Date) => {
    setFocused(d);
    setSelected(d);
    setAnnouncement(`Selected ${fullDate(d)}`);
  };

  const onGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: Date | null = null;
    switch (e.key) {
      case 'ArrowLeft': next = addDays(focused, -1); break;
      case 'ArrowRight': next = addDays(focused, 1); break;
      case 'ArrowUp': next = addDays(focused, -7); break;
      case 'ArrowDown': next = addDays(focused, 7); break;
      case 'Home': next = addDays(focused, -focused.getDay()); break;
      case 'End': next = addDays(focused, 6 - focused.getDay()); break;
      case 'PageUp': next = addMonths(focused, e.shiftKey ? -12 : -1); break;
      case 'PageDown': next = addMonths(focused, e.shiftKey ? 12 : 1); break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        pickDate(focused);
        return;
      default:
        return;
    }
    e.preventDefault();
    shouldMoveFocus.current = true;
    setFocused(next);
  };

  return (
    <>
      <style>{css}</style>
      <div className="dp">
        <div className="hdr">
          <button
            type="button"
            className="nav"
            aria-label="Previous month"
            onClick={() => setFocused((d) => addMonths(d, -1))}
          >
            ‹
          </button>
          <h2 id={headingId} aria-live="off">
            {MONTHS[month]} {year}
          </h2>
          <button
            type="button"
            className="nav"
            aria-label="Next month"
            onClick={() => setFocused((d) => addMonths(d, 1))}
          >
            ›
          </button>
        </div>

        <div
          ref={gridRef}
          role="grid"
          aria-labelledby={headingId}
          className="grid"
          onKeyDown={onGridKeyDown}
        >
          <div role="row" className="row">
            {WEEKDAYS.map((w) => (
              <div role="columnheader" key={w} className="wd" aria-label={w}>
                {w}
              </div>
            ))}
          </div>

          {weeks.map((week, wi) => (
            <div role="row" key={wi} className="row">
              {week.map((d) => {
                const isFocused = sameDay(d, focused);
                const isSelected = selected !== null && sameDay(d, selected);
                const isToday = sameDay(d, now);
                const isOutside = d.getMonth() !== month;
                return (
                  <div
                    key={d.toDateString()}
                    role="gridcell"
                    aria-label={fullDate(d)}
                    aria-selected={isSelected}
                    tabIndex={isFocused ? 0 : -1}
                    data-focus={isFocused ? 'true' : undefined}
                    className={`cell${isOutside ? ' out' : ''}${isToday ? ' today' : ''}`}
                    onClick={() => pickDate(d)}
                  >
                    {d.getDate()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div role="status" aria-live="polite" className="sr">
          {announcement}
        </div>
        <p className="picked">
          Selected date: {selected ? fullDate(selected) : 'none'}
        </p>
      </div>
    </>
  );
}
