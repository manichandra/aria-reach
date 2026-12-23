import React, { useMemo, useState } from "react";

type Key = "name" | "role" | "start";
type Emp = { name: string; role: string; start: string };

const DATA: Emp[] = [
  { name: "Ada Lovelace", role: "Engineer", start: "2019-03-11" },
  { name: "Grace Hopper", role: "Architect", start: "2017-08-01" },
  { name: "Alan Turing", role: "Researcher", start: "2021-01-18" },
  { name: "Margaret Hamilton", role: "Manager", start: "2015-06-22" },
  { name: "Linus Torvalds", role: "Engineer", start: "2020-10-05" },
];

const COLS: { key: Key; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "start", label: "Start date" },
];

export default function SortableTable() {
  const [sortKey, setSortKey] = useState<Key | null>(null);
  const [dir, setDir] = useState<"ascending" | "descending">("ascending");

  const rows = useMemo(() => {
    if (!sortKey) return DATA;
    const sorted = [...DATA].sort((a, b) => a[sortKey].localeCompare(b[sortKey]));
    return dir === "ascending" ? sorted : sorted.reverse();
  }, [sortKey, dir]);

  const onSort = (key: Key) => {
    if (key === sortKey) setDir((d) => (d === "ascending" ? "descending" : "ascending"));
    else {
      setSortKey(key);
      setDir("ascending");
    }
  };

  return (
    <div>
      <style>{css}</style>
      <table className="st-table">
        <caption className="st-caption">Employees</caption>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={sortKey === c.key ? dir : "none"}
                className="st-th"
              >
                <button type="button" className="st-btn" onClick={() => onSort(c.key)}>
                  {c.label}
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    {sortKey === c.key && dir === "descending" ? (
                      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
                    ) : sortKey === c.key ? (
                      <path d="M2 8l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="2" />
                    ) : (
                      <path d="M3 5l3-3 3 3M3 7l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    )}
                  </svg>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="st-td">{r.name}</td>
              <td className="st-td">{r.role}</td>
              <td className="st-td">{r.start}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const css = `
.st-table { border-collapse: collapse; min-width: 420px; color: #111827; }
.st-caption { text-align: left; font-weight: 700; padding-bottom: 8px; }
.st-th { text-align: left; border-bottom: 2px solid #374151; padding: 0; }
.st-btn { display: inline-flex; align-items: center; gap: 6px; width: 100%; font: inherit; font-weight: 700; text-align: left; padding: 8px 12px; border: 0; background: transparent; color: inherit; cursor: pointer; }
.st-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
.st-td { padding: 8px 12px; border-bottom: 1px solid #d1d5db; }
`;
