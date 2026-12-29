import { Component, computed, signal } from '@angular/core';

type Key = 'name' | 'role' | 'start';

@Component({
  selector: 'app-sortable-table',
  standalone: true,
  template: `
    <table>
      <caption>Employees</caption>
      <thead>
        <tr>
          @for (col of columns; track col.key) {
            <th scope="col" [attr.aria-sort]="ariaSort(col.key)">
              <button type="button" (click)="sort(col.key)">
                {{ col.label }}
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false" [style.opacity]="sortKey() === col.key ? 1 : 0.3">
                  <path [attr.d]="sortKey() === col.key && dir() === 'desc' ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (e of rows(); track e.name) {
          <tr>
            <th scope="row">{{ e.name }}</th>
            <td>{{ e.role }}</td>
            <td><time [attr.datetime]="e.start">{{ e.start }}</time></td>
          </tr>
        }
      </tbody>
    </table>
    <p class="sr-only" role="status">Sorted by {{ sortKey() }}, {{ dir() === 'asc' ? 'ascending' : 'descending' }}.</p>
  `,
  styles: [`
    table { border-collapse: collapse; width: 100%; max-width: 520px; color: #111; }
    caption { text-align: left; font-weight: 600; padding-bottom: 8px; }
    th, td { padding: 8px 12px; border-bottom: 1px solid #ccc; text-align: left; }
    thead th { background: #f3f4f6; padding: 0; }
    thead button { display: flex; align-items: center; gap: 6px; width: 100%; padding: 8px 12px; border: 0; background: transparent; color: #111; font: inherit; font-weight: 600; cursor: pointer; }
    thead button:focus-visible { outline: 3px solid #1a56db; outline-offset: -3px; }
    tbody th { font-weight: 400; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  `],
})
export class SortableTableComponent {
  columns: { key: Key; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'start', label: 'Start date' },
  ];
  data = [
    { name: 'Alice Johnson', role: 'Engineer', start: '2021-03-15' },
    { name: 'Bob Smith', role: 'Designer', start: '2019-07-01' },
    { name: 'Carla Gomez', role: 'Product Manager', start: '2022-01-10' },
    { name: 'Dev Patel', role: 'QA Analyst', start: '2020-11-23' },
    { name: 'Emma Wilson', role: 'Engineering Manager', start: '2018-05-30' },
  ];
  sortKey = signal<Key>('name');
  dir = signal<'asc' | 'desc'>('asc');

  rows = computed(() => {
    const k = this.sortKey();
    const m = this.dir() === 'asc' ? 1 : -1;
    return [...this.data].sort((a, b) => a[k].localeCompare(b[k]) * m);
  });

  sort(k: Key) {
    if (this.sortKey() === k) this.dir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { this.sortKey.set(k); this.dir.set('asc'); }
  }

  ariaSort(k: Key) {
    return this.sortKey() === k ? (this.dir() === 'asc' ? 'ascending' : 'descending') : 'none';
  }
}
