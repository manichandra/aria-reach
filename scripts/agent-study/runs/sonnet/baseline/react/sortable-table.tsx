import React, { useMemo, useState } from "react";

interface Employee {
  name: string;
  role: string;
  start: string; // ISO date
}

const DATA: Employee[] = [
  { name: "Alice Johnson", role: "Engineer", start: "2021-03-15" },
  { name: "Bob Smith", role: "Designer", start: "2019-07-01" },
  { name: "Carla Gomez", role: "Product Manager", start: "2022-01-10" },
  { name: "David Lee", role: "QA Analyst", start: "2020-11-23" },
  { name: "Emma Wilson", role: "Engineer", start: "2018-05-07" },
];

type Key = "name" | "role" | "start";
const COLUMNS: { key: Key; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "start", label: "Start date" },
];

export default function SortableTable() {
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" } | null>(null);

  const rows = useMemo(() => {
    if (!sort) return DATA;
    const sorted = [...DATA].sort((a, b) => a[sort.key].localeCompare(b[sort.key]));
    return sort.dir === "asc" ? sorted : sorted.reverse();
  }, [sort]);

  const toggle = (key: Key) =>
    setSort((s) => (s && s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  const cell: React.CSSProperties = { padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <table style={{ borderCollapse: "collapse", minWidth: 440, fontSize: 14 }}>
        <caption style={{ textAlign: "left", fontWeight: 600, marginBottom: 8 }}>Employees</caption>
        <thead>
          <tr>
            {COLUMNS.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"}
                  style={{ ...cell, background: "#f3f4f6", padding: 0 }}
                >
                  <button
                    onClick={() => toggle(c.key)}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
                      padding: "10px 12px", background: "none", border: "none", font: "inherit", fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    {c.label}
                    <svg width="12" height="14" viewBox="0 0 12 16" aria-hidden="true">
                      <path d="M6 1L2 6h8z" fill={active && sort!.dir === "asc" ? "#111" : "#bbb"} />
                      <path d="M6 15L2 10h8z" fill={active && sort!.dir === "desc" ? "#111" : "#bbb"} />
                    </svg>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td style={cell}>{r.name}</td>
              <td style={cell}>{r.role}</td>
              <td style={cell}>
                <time dateTime={r.start}>
                  {new Date(r.start + "T00:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                </time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
