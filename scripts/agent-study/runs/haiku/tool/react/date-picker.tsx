import React, { useId, useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", width: 288 },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  monthLabel: { fontWeight: 600, fontSize: 16 },
  navButton: {
    width: 32,
    height: 32,
    border: "1px solid #c6c6c6",
    borderRadius: 4,
    background: "#ffffff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, margin: 0, padding: 0, border: "none" },
  weekday: { textAlign: "center", fontSize: 12, color: "#565c65", padding: "4px 0" },
  dayButton: {
    height: 36,
    border: "1px solid transparent",
    borderRadius: 4,
    background: "transparent",
    cursor: "pointer",
    font: "inherit",
    color: "#1a1a1a",
    padding: 0,
  },
  dayOutside: { color: "#9a9a9a" },
  dayToday: { borderColor: "#1a4f9c" },
  daySelected: { background: "#1a4f9c", color: "#ffffff", fontWeight: 600 },
  footer: { marginTop: 10, fontSize: 14 },
};

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  const points = direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <polyline points={points} />
    </svg>
  );
}

export default function DatePicker() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<Date | null>(null);
  const headingId = useId();

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const dayCount = daysInMonth(viewYear, viewMonth);
  const prevMonthDays = daysInMonth(viewYear, viewMonth - 1);

  const cells: { date: Date; outside: boolean }[] = [];
  for (let i = firstWeekday - 1; i >= 0; i--) {
    cells.push({ date: new Date(viewYear, viewMonth - 1, prevMonthDays - i), outside: true });
  }
  for (let day = 1; day <= dayCount; day++) {
    cells.push({ date: new Date(viewYear, viewMonth, day), outside: false });
  }
  while (cells.length % 7 !== 0) {
    const next = cells.length - firstWeekday - dayCount;
    cells.push({ date: new Date(viewYear, viewMonth + 1, next + 1), outside: true });
  }

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <button type="button" aria-label="Previous month" style={styles.navButton} onClick={() => shiftMonth(-1)}>
          <ChevronIcon direction="left" />
        </button>
        <span id={headingId} aria-live="polite" style={styles.monthLabel}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button type="button" aria-label="Next month" style={styles.navButton} onClick={() => shiftMonth(1)}>
          <ChevronIcon direction="right" />
        </button>
      </div>

      <table role="grid" aria-labelledby={headingId} style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            {WEEKDAYS.map((day) => (
              <th key={day} scope="col" abbr={day} style={styles.weekday}>
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <tr key={row}>
              {cells.slice(row * 7, row * 7 + 7).map(({ date, outside }) => {
                const isSelected = selected !== null && sameDay(date, selected);
                const isToday = sameDay(date, today);
                const style: React.CSSProperties = {
                  ...styles.dayButton,
                  ...(outside ? styles.dayOutside : {}),
                  ...(isToday ? styles.dayToday : {}),
                  ...(isSelected ? styles.daySelected : {}),
                };
                return (
                  <td
                    key={date.toISOString()}
                    role="gridcell"
                    aria-selected={isSelected}
                    style={{ padding: 0 }}
                  >
                    <button
                      type="button"
                      aria-label={date.toDateString()}
                      style={style}
                      onClick={() => {
                        setSelected(date);
                        if (outside) {
                          setViewYear(date.getFullYear());
                          setViewMonth(date.getMonth());
                        }
                      }}
                    >
                      {date.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <p role="status" style={styles.footer}>
        {selected ? `Selected: ${selected.toDateString()}` : "No date selected"}
      </p>
    </div>
  );
}
