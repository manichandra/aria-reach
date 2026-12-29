import { Component } from '@angular/core';

type SortKey = 'name' | 'role' | 'startDate';
type SortDir = 'asc' | 'desc';

interface Employee {
  name: string;
  role: string;
  startDate: string; // ISO yyyy-mm-dd
}

/**
 * Data table with sortable headers. Each sort control is a button inside its
 * column header, and the th carries aria-sort ("ascending" or "descending").
 * Start dates use <time> elements in ISO format, and the new sort order is
 * announced through a status region.
 */
@Component({
  selector: 'app-sortable-table',
  standalone: true,
  template: `
    <table class="emp-table">
      <caption>Employees</caption>
      <thead>
        <tr>
          @for (col of columns; track col.key) {
            <th scope="col" [attr.aria-sort]="ariaSort(col.key)">
              <button type="button" class="sort-btn" (click)="sortBy(col.key)">
                {{ col.label }}
                <svg
                  aria-hidden="true"
                  focusable="false"
                  class="sort-icon"
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  [class.hidden]="sortKey !== col.key"
                >
                  <path
                    [attr.d]="sortKey === col.key && sortDir === 'desc' ? 'M7 10l5 5 5-5z' : 'M7 14l5-5 5 5z'"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (emp of sortedRows; track emp.name) {
          <tr>
            <td>{{ emp.name }}</td>
            <td>{{ emp.role }}</td>
            <td><time [attr.datetime]="emp.startDate">{{ emp.startDate }}</time></td>
          </tr>
        }
      </tbody>
    </table>

    <p class="sr-only" role="status" aria-live="polite">{{ announcement }}</p>
  `,
  styles: [`
    .emp-table {
      width: 100%;
      max-width: 40rem;
      border-collapse: collapse;
      color: #1a1a1a;
    }
    caption {
      text-align: left;
      font-weight: 700;
      font-size: 1.125rem;
      margin-bottom: 0.5rem;
    }
    th,
    td {
      padding: 0.625rem 0.75rem;
      border-bottom: 1px solid #b3b3b3;
      text-align: left;
    }
    th {
      background: #f0f0f0;
    }
    .sort-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: none;
      color: #1a1a1a;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .sort-btn:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .sort-icon.hidden {
      opacity: 0.35;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `],
})
export class SortableTableComponent {
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'startDate', label: 'Start date' },
  ];

  readonly rows: Employee[] = [
    { name: 'Priya Raman', role: 'Product Designer', startDate: '2019-04-15' },
    { name: 'Marcus Chen', role: 'Backend Engineer', startDate: '2021-09-01' },
    { name: 'Elena Torres', role: 'QA Analyst', startDate: '2017-02-20' },
    { name: 'Daniel Okafor', role: 'Engineering Manager', startDate: '2015-11-09' },
    { name: 'Sofia Lindqvist', role: 'Frontend Engineer', startDate: '2023-06-12' },
  ];

  sortKey: SortKey | null = null;
  sortDir: SortDir = 'asc';
  announcement = '';

  get sortedRows(): Employee[] {
    if (!this.sortKey) {
      return this.rows;
    }
    const key = this.sortKey;
    const factor = this.sortDir === 'asc' ? 1 : -1;
    return [...this.rows].sort((a, b) => a[key].localeCompare(b[key]) * factor);
  }

  sortBy(key: SortKey): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = 'asc';
    }
    const label = this.columns.find((c) => c.key === key)?.label ?? key;
    const order = this.sortDir === 'asc' ? 'ascending' : 'descending';
    this.announcement = `Sorted by ${label}, ${order}.`;
  }

  ariaSort(key: SortKey): 'ascending' | 'descending' | null {
    if (this.sortKey !== key) {
      return null;
    }
    return this.sortDir === 'asc' ? 'ascending' : 'descending';
  }
}
