import React, { useMemo, useState } from "react";

type Employee = { name: string; role: string; startDate: string };
type SortKey = keyof Employee;
type SortDir = "asc" | "desc";

const EMPLOYEES: Employee[] = [
  { name: "Ava Thompson", role: "Software Engineer", startDate: "2021-03-15" },
  { name: "Ben Ortiz", role: "Product Manager", startDate: "2019-07-01" },
  { name: "Chloe Nguyen", role: "UX Designer", startDate: "2022-11-08" },
  { name: "Daniel Patel", role: "Data Analyst", startDate: "2020-01-27" },
  { name: "Emma Johansson", role: "QA Engineer", startDate: "2023-05-22" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "startDate", label: "Start date" },
];

const styles: Record<string, React.CSSProperties> = {
  table: {
    width: "100%",
    maxWidth: 640,
    borderCollapse: "collapse",
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
  },
  th: {
    textAlign: "left",
    padding: 0,
    borderBottom: "2px solid #ccc",
    background: "#f5f5f5",
  },
  sortButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 12px",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
    color: "#222",
    textAlign: "left",
  },
  td: { padding: "10px 12px", borderBottom: "1px solid #e5e5e5", color: "#333" },
};

function SortIcon({ dir }: { dir: SortDir | null }) {
  const up = dir !== "desc";
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style={{ opacity: dir ? 1 : 0.35 }}>
      <path
        d={up ? "M6 2 L10 6 L2 6 Z" : "M6 10 L2 6 L10 6 Z"}
        fill="currentColor"
      />
    </svg>
  );
}

export default function SortableTable() {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const rows = useMemo(() => {
    const copy = [...EMPLOYEES];
    copy.sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [sortKey, sortDir]);

  const onSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <table style={styles.table}>
      <thead>
        <tr>
          {COLUMNS.map((col) => {
            const active = col.key === sortKey;
            const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : "none";
            return (
              <th key={col.key} aria-sort={ariaSort} style={styles.th}>
                <button style={styles.sortButton} onClick={() => onSort(col.key)}>
                  {col.label}
                  <SortIcon dir={active ? sortDir : null} />
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td style={styles.td}>{row.name}</td>
            <td style={styles.td}>{row.role}</td>
            <td style={styles.td}>{row.startDate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
