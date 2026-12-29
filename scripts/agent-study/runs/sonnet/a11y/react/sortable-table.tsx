import React, { useMemo, useState } from "react";

const css = `
.st{border-collapse:collapse;color:#1a1a1a;min-width:420px}
.st caption{text-align:left;font-weight:600;padding:8px 0}
.st th,.st td{border:1px solid #767676;padding:8px 12px;text-align:left}
.st th{background:#f0f0f0}
.st th button{font:inherit;font-weight:bold;background:none;border:none;color:#1a1a1a;cursor:pointer;display:inline-flex;gap:6px;align-items:center;padding:2px 4px}
.st th button:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.st-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;

type Col = "name" | "role" | "start";

const DATA = [
  { name: "Alice Johnson", role: "Engineer", start: "2019-03-15" },
  { name: "Bob Smith", role: "Designer", start: "2021-07-01" },
  { name: "Carla Gomez", role: "Product Manager", start: "2018-11-20" },
  { name: "Dev Patel", role: "Analyst", start: "2022-01-10" },
  { name: "Emma Wilson", role: "Support Lead", start: "2020-05-05" },
];

const COLS: { key: Col; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "start", label: "Start date" },
];

const fmtDate = (s: string) =>
  new Date(s + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

export default function SortableTable() {
  const [sort, setSort] = useState<{ col: Col; dir: "ascending" | "descending" } | null>(null);
  const [announce, setAnnounce] = useState("");

  const rows = useMemo(() => {
    if (!sort) return DATA;
    const m = sort.dir === "ascending" ? 1 : -1;
    return [...DATA].sort((a, b) => a[sort.col].localeCompare(b[sort.col]) * m);
  }, [sort]);

  const toggle = (col: Col, label: string) => {
    const dir = sort?.col === col && sort.dir === "ascending" ? "descending" : "ascending";
    setSort({ col, dir });
    setAnnounce(`Table sorted by ${label}, ${dir}`);
  };

  return (
    <div>
      <style>{css}</style>
      <table className="st">
        <caption>Employees</caption>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort?.col === c.key ? sort.dir : undefined}>
                <button type="button" onClick={() => toggle(c.key, c.label)}>
                  {c.label}
                  <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true" focusable="false">
                    <path d="M6 1L2 5h8z" fill={sort?.col === c.key && sort.dir === "ascending" ? "#1a1a1a" : "#a0a0a0"} stroke="#1a1a1a" strokeWidth=".5" />
                    <path d="M6 13L2 9h8z" fill={sort?.col === c.key && sort.dir === "descending" ? "#1a1a1a" : "#a0a0a0"} stroke="#1a1a1a" strokeWidth=".5" />
                  </svg>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row" style={{ background: "transparent", fontWeight: "normal" }}>{r.name}</th>
              <td>{r.role}</td>
              <td>
                <time dateTime={r.start}>{fmtDate(r.start)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="st-sr" role="status" aria-live="polite">{announce}</div>
    </div>
  );
}
