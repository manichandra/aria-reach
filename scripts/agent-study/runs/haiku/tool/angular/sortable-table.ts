import { Component, computed, signal } from '@angular/core';

type SortKey = 'name' | 'role' | 'startDate';
type SortDirection = 'ascending' | 'descending';

interface Employee {
  name: string;
  role: string;
  startDate: string;
}

@Component({
  selector: 'app-sortable-table',
  standalone: true,
  template: `
    <table class="table">
      <caption>Employees</caption>
      <thead>
        <tr>
          @for (col of columns; track col.key) {
            <th scope="col" [attr.aria-sort]="sortKey() === col.key ? sortDir() : 'none'">
              <button type="button" class="sort-btn" (click)="sortBy(col.key)">
                {{ col.label }}
                <svg
                  class="arrow"
                  [class.active]="sortKey() === col.key"
                  [class.desc]="sortKey() === col.key && sortDir() === 'descending'"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M12 5l6 7H6z" fill="currentColor" />
                  <path d="M12 19l-6-7h12z" fill="currentColor" opacity="0.35" />
                </svg>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (emp of sortedRows(); track emp.name) {
          <tr>
            <td>{{ emp.name }}</td>
            <td>{{ emp.role }}</td>
            <td>{{ emp.startDate }}</td>
          </tr>
        }
      </tbody>
    </table>
    <p class="status" aria-live="polite">
      Sorted by {{ sortLabel() }}, {{ sortDir() }}
    </p>
  `,
  styles: [`
    .table { width: 100%; max-width: 640px; border-collapse: collapse; font-family: system-ui, sans-serif; }
    caption { text-align: left; font-weight: 600; margin-bottom: 0.5rem; }
    th, td { padding: 0.6rem 0.75rem; border-bottom: 1px solid #d0d0d0; text-align: left; }
    th { background: #f4f6f9; }
    .sort-btn {
      display: inline-flex; align-items: center; gap: 0.4rem; padding: 0; border: 0;
      background: none; font: inherit; font-weight: 600; cursor: pointer;
    }
    .sort-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .arrow { opacity: 0.3; transition: transform 0.15s ease; }
    .arrow.active { opacity: 1; color: #0b4ea2; }
    .arrow.desc { transform: rotate(180deg); }
    .status { margin-top: 0.5rem; font-size: 0.85rem; color: #555; }
  `],
})
export class SortableTableComponent {
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'startDate', label: 'Start date' },
  ];

  readonly rows: Employee[] = [
    { name: 'Ava Thompson', role: 'Product Designer', startDate: '2019-03-14' },
    { name: 'Ben Okafor', role: 'Backend Engineer', startDate: '2021-07-01' },
    { name: 'Carla Mendes', role: 'QA Analyst', startDate: '2017-11-20' },
    { name: 'Dev Patel', role: 'Engineering Manager', startDate: '2015-05-04' },
    { name: 'Elena Rossi', role: 'Frontend Engineer', startDate: '2022-01-10' },
  ];

  readonly sortKey = signal<SortKey>('name');
  readonly sortDir = signal<SortDirection>('ascending');

  readonly sortLabel = computed(
    () => this.columns.find((c) => c.key === this.sortKey())?.label ?? '',
  );

  readonly sortedRows = computed(() => {
    const key = this.sortKey();
    const factor = this.sortDir() === 'ascending' ? 1 : -1;
    return [...this.rows].sort((a, b) => a[key].localeCompare(b[key]) * factor);
  });

  sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'ascending' ? 'descending' : 'ascending'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('ascending');
    }
  }
}
