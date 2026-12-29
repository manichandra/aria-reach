import { Component, computed, signal } from '@angular/core';

type SortKey = 'name' | 'role' | 'startDate';
type SortDir = 'asc' | 'desc';

interface Employee {
  name: string;
  role: string;
  startDate: string; // ISO yyyy-mm-dd
}

@Component({
  selector: 'app-sortable-table',
  standalone: true,
  template: `
    <table class="table">
      <thead>
        <tr>
          @for (col of columns; track col.key) {
            <th
              scope="col"
              [attr.aria-sort]="sortKey() === col.key ? (sortDir() === 'asc' ? 'ascending' : 'descending') : 'none'"
            >
              <button type="button" class="sort-btn" (click)="sortBy(col.key)">
                {{ col.label }}
                <span class="indicator" aria-hidden="true">
                  @if (sortKey() === col.key) {
                    {{ sortDir() === 'asc' ? '▲' : '▼' }}
                  } @else {
                    ⇅
                  }
                </span>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (emp of sortedEmployees(); track emp.name) {
          <tr>
            <td>{{ emp.name }}</td>
            <td>{{ emp.role }}</td>
            <td>{{ emp.startDate }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: [`
    .table {
      width: 100%;
      max-width: 640px;
      border-collapse: collapse;
      font-family: system-ui, sans-serif;
      font-size: 0.95rem;
    }
    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid #ddd;
      text-align: left;
    }
    th { background: #f5f5f5; }
    .sort-btn {
      background: none;
      border: none;
      padding: 0;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      gap: 6px;
      align-items: center;
    }
    .sort-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .indicator { font-size: 0.75rem; color: #666; }
    tbody tr:hover { background: #fafafa; }
  `],
})
export class SortableTableComponent {
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'startDate', label: 'Start date' },
  ];

  readonly employees: Employee[] = [
    { name: 'Priya Natarajan', role: 'Senior Engineer', startDate: '2019-03-18' },
    { name: 'Carlos Mendes', role: 'Product Manager', startDate: '2021-07-01' },
    { name: 'Aiko Tanaka', role: 'UX Designer', startDate: '2018-11-05' },
    { name: 'Samuel Okafor', role: 'QA Lead', startDate: '2022-01-24' },
    { name: 'Lena Fischer', role: 'Data Analyst', startDate: '2020-09-14' },
  ];

  readonly sortKey = signal<SortKey>('name');
  readonly sortDir = signal<SortDir>('asc');

  readonly sortedEmployees = computed(() => {
    const key = this.sortKey();
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...this.employees].sort((a, b) => a[key].localeCompare(b[key]) * dir);
  });

  sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }
}
