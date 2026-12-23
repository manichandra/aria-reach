import React, { useMemo, useState } from 'react';

type Employee = { id: number; name: string; role: string; start: string }; // start is ISO yyyy-mm-dd
type SortKey = 'name' | 'role' | 'start';
type Direction = 'ascending' | 'descending';

const EMPLOYEES: Employee[] = [
  { id: 1, name: 'Ava Patel', role: 'Product Designer', start: '2019-03-11' },
  { id: 2, name: 'Ben Carter', role: 'Software Engineer', start: '2021-07-01' },
  { id: 3, name: 'Chloe Nguyen', role: 'QA Analyst', start: '2018-11-19' },
  { id: 4, name: 'Diego Ramirez', role: 'Engineering Manager', start: '2016-05-30' },
  { id: 5, name: 'Erin Walsh', role: 'Technical Writer', start: '2022-01-10' },
];

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'start', label: 'Start date' },
];

const css = `
.tbl-wrap{font-family:system-ui,sans-serif;color:#1a1a1a;overflow-x:auto}
.tbl{border-collapse:collapse;width:100%;min-width:480px}
.tbl caption{text-align:left;font-weight:600;font-size:1.125rem;margin-bottom:8px;caption-side:top}
.tbl th,.tbl td{text-align:left;padding:10px 12px;border-bottom:1px solid #b0b0b0}
.tbl th{background:#f2f2f2;padding:0}
.sortbtn{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;padding:10px 12px;border:0;background:none;font:inherit;font-weight:600;color:#1a1a1a;cursor:pointer;text-align:left}
.sortbtn:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
.ind{font-size:.75rem;color:#444}
`;

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function SortableTable() {
  const [sort, setSort] = useState<{ key: SortKey; dir: Direction }>({
    key: 'name',
    dir: 'ascending',
  });

  const rows = useMemo(() => {
    const copy = [...EMPLOYEES];
    copy.sort((a, b) => {
      const result = a[sort.key].localeCompare(b[sort.key]);
      return sort.dir === 'ascending' ? result : -result;
    });
    return copy;
  }, [sort]);

  const toggleSort = (key: SortKey) =>
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'ascending' ? 'descending' : 'ascending' }
        : { key, dir: 'ascending' }
    );

  return (
    <>
      <style>{css}</style>
      <div className="tbl-wrap">
        <table className="tbl">
          <caption>Employees</caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key;
                const ariaSort = active ? sort.dir : 'none';
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort}>
                    <button type="button" className="sortbtn" onClick={() => toggleSort(col.key)}>
                      <span>{col.label}</span>
                      <span className="ind" aria-hidden="true">
                        {active ? (sort.dir === 'ascending' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{e.name}</td>
                <td>{e.role}</td>
                <td>
                  <time dateTime={e.start}>{formatDate(e.start)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
