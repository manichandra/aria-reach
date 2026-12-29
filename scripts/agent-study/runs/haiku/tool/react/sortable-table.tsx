import React, { useMemo, useState } from "react";

type Employee = { name: string; role: string; startDate: string };
type SortKey = keyof Employee;
type SortDirection = "ascending" | "descending";

const EMPLOYEES: Employee[] = [
  { name: "Ava Thompson", role: "Product Designer", startDate: "2021-03-15" },
  { name: "Ben Ortiz", role: "Software Engineer", startDate: "2019-07-01" },
  { name: "Chloe Nakamura", role: "Engineering Manager", startDate: "2017-11-20" },
  { name: "Dev Patel", role: "Data Analyst", startDate: "2023-01-09" },
  { name: "Elena Rossi", role: "QA Engineer", startDate: "2020-05-27" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "startDate", label: "Start date" },
];

const styles: Record<string, React.CSSProperties> = {
  table: {
    borderCollapse: "collapse",
    width: "100%",
    maxWidth: 640,
    fontFamily: "system-ui, sans-serif",
    fontSize: 15,
  },
  th: {
    textAlign: "left",
    borderBottom: "2px solid #565c65",
    padding: 0,
  },
  sortButton: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    width: "100%",
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    font: "inherit",
    fontWeight: 600,
    textAlign: "left",
    cursor: "pointer",
    color: "#1a1a1a",
  },
  td: { padding: "10px 12px", borderBottom: "1px solid #dfe1e2", color: "#1a1a1a" },
};

function SortIcon({ direction }: { direction: SortDirection | null }) {
  const points = direction === "descending" ? "6 9 12 15 18 9" : "6 15 12 9 18 15";
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ opacity: direction ? 1 : 0.35 }}>
      <polyline points={points} />
    </svg>
  );
}

export default function SortableTable() {
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("ascending");

  const rows = useMemo(() => {
    if (!sortKey) return EMPLOYEES;
    const sorted = [...EMPLOYEES].sort((a, b) => a[sortKey].localeCompare(b[sortKey]));
    return sortDirection === "descending" ? sorted.reverse() : sorted;
  }, [sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((dir) => (dir === "ascending" ? "descending" : "ascending"));
    } else {
      setSortKey(key);
      setSortDirection("ascending");
    }
  };

  return (
    <table style={styles.table}>
      <caption style={{ textAlign: "left", fontWeight: 600, marginBottom: 8 }}>Employees</caption>
      <thead>
        <tr>
          {COLUMNS.map((column) => {
            const isSorted = sortKey === column.key;
            const ariaSort: React.AriaAttributes["aria-sort"] = isSorted ? sortDirection : "none";
            return (
              <th key={column.key} scope="col" aria-sort={ariaSort} style={styles.th}>
                <button type="button" style={styles.sortButton} onClick={() => handleSort(column.key)}>
                  {column.label}
                  <SortIcon direction={isSorted ? sortDirection : null} />
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((employee) => (
          <tr key={employee.name}>
            <td style={styles.td}>{employee.name}</td>
            <td style={styles.td}>{employee.role}</td>
            <td style={styles.td}>{employee.startDate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
