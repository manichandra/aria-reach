import React, { useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const styles: Record<string, React.CSSProperties> = {
  root: {
    width: 280,
    fontFamily: "system-ui, sans-serif",
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: 12,
    background: "#fff",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  navButton: {
    background: "none",
    border: "1px solid #ccc",
    borderRadius: 4,
    width: 32,
    height: 32,
    cursor: "pointer",
    fontSize: 16,
  },
  monthLabel: { fontSize: 15, fontWeight: 600 },
  grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 },
  weekday: { textAlign: "center", fontSize: 12, color: "#777", padding: "4px 0" },
  day: {
    height: 34,
    border: "none",
    background: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontSize: 14,
    color: "#222",
  },
  dayOutside: { color: "#bbb" },
  dayToday: { fontWeight: 700, outline: "1px solid #1a56db" },
  daySelected: { background: "#1a56db", color: "#fff" },
  footer: { marginTop: 10, fontSize: 14, color: "#333" },
};

function buildCells(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const cells: { date: Date; outside: boolean }[] = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, daysInPrev - i), outside: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), outside: false });
  }
  while (cells.length % 7 !== 0 || cells.length < 35) {
    const next = cells.length - firstDay - daysInMonth + 1;
    cells.push({ date: new Date(year, month + 1, next), outside: true });
  }
  return cells;
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function DatePicker() {
  const today = new Date();
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState<Date | null>(null);

  const cells = buildCells(view.year, view.month);

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <button style={styles.navButton} aria-label="Previous month" onClick={() => shift(-1)}>
          ‹
        </button>
        <span style={styles.monthLabel} aria-live="polite">
          {MONTHS[view.month]} {view.year}
        </span>
        <button style={styles.navButton} aria-label="Next month" onClick={() => shift(1)}>
          ›
        </button>
      </div>

      <div role="grid" aria-label={`${MONTHS[view.month]} ${view.year}`} style={styles.grid}>
        {WEEKDAYS.map((w) => (
          <div key={w} role="columnheader" style={styles.weekday}>
            {w}
          </div>
        ))}
        {cells.map(({ date, outside }) => {
          const isSelected = selected !== null && sameDay(date, selected);
          const isToday = sameDay(date, today);
          return (
            <button
              key={date.toISOString()}
              role="gridcell"
              aria-selected={isSelected}
              aria-label={date.toDateString()}
              style={{
                ...styles.day,
                ...(outside ? styles.dayOutside : {}),
                ...(isToday ? styles.dayToday : {}),
                ...(isSelected ? styles.daySelected : {}),
              }}
              onClick={() => {
                setSelected(date);
                if (outside) setView({ year: date.getFullYear(), month: date.getMonth() });
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div style={styles.footer}>
        {selected ? `Selected: ${selected.toDateString()}` : "No date selected"}
      </div>
    </div>
  );
}
