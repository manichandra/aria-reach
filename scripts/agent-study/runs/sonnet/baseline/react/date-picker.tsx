import React, { useState } from "react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function DatePicker() {
  const today = new Date();
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date | null>(null);

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shift = (delta: number) => setView(new Date(year, month + delta, 1));

  const navBtn: React.CSSProperties = {
    background: "none", border: "1px solid #ccc", borderRadius: 6, width: 32, height: 32, cursor: "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center",
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, width: 280 }}>
      <p style={{ margin: "0 0 8px", fontSize: 14 }}>
        Selected date: <strong>{selected ? selected.toLocaleDateString(undefined, { dateStyle: "long" }) : "none"}</strong>
      </p>
      <div role="group" aria-label="Calendar" style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <button style={navBtn} aria-label="Previous month" onClick={() => shift(-1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div aria-live="polite" style={{ fontWeight: 600 }}>{MONTHS[month]} {year}</div>
          <button style={navBtn} aria-label="Next month" onClick={() => shift(1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <table role="grid" style={{ borderCollapse: "collapse", width: "100%", textAlign: "center" }}>
          <thead>
            <tr>
              {DAYS.map((d) => (
                <th key={d} scope="col" style={{ fontSize: 12, color: "#666", padding: 4, fontWeight: 500 }}>{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: cells.length / 7 }, (_, r) => (
              <tr key={r}>
                {cells.slice(r * 7, r * 7 + 7).map((day, c) => {
                  if (day === null) return <td key={c} />;
                  const date = new Date(year, month, day);
                  const isSel = selected && sameDay(selected, date);
                  const isToday = sameDay(today, date);
                  return (
                    <td key={c} style={{ padding: 1 }}>
                      <button
                        aria-pressed={!!isSel}
                        aria-label={date.toLocaleDateString(undefined, { dateStyle: "full" })}
                        aria-current={isToday ? "date" : undefined}
                        onClick={() => setSelected(date)}
                        style={{
                          width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 13,
                          border: isToday && !isSel ? "1px solid #2563eb" : "1px solid transparent",
                          background: isSel ? "#2563eb" : "transparent", color: isSel ? "#fff" : "#222",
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
    </div>
  );
}
