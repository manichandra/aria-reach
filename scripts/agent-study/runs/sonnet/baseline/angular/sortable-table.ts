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
          @for (c of cols; track c.key) {
            <th scope="col" [attr.aria-sort]="ariaSort(c.key)">
              <button type="button" class="sort" (click)="sort(c.key)">
                {{ c.label }}
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  @if (sortKey() !== c.key) {
                    <path d="M8 9l4-4 4 4M8 15l4 4 4-4" opacity=".45"/>
                  } @else if (dir() === 'asc') {
                    <path d="M6 15l6-6 6 6"/>
                  } @else {
                    <path d="M6 9l6 6 6-6"/>
                  }
                </svg>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (e of rows(); track e.name) {
          <tr>
            <td>{{ e.name }}</td>
            <td>{{ e.role }}</td>
            <td>{{ e.start }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: [`
    table { border-collapse: collapse; min-width: 440px; }
    caption { text-align: left; font-weight: 600; padding-bottom: 8px; }
    th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #ddd; }
    th { background: #f3f4f6; padding: 0; }
    .sort { display: flex; align-items: center; gap: 6px; width: 100%; font: inherit; font-weight: 600; padding: 8px 12px; border: 0; background: none; cursor: pointer; text-align: left; }
    .sort:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
  `],
})
export class SortableTable {
  cols: { key: Key; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'start', label: 'Start date' },
  ];
  data = [
    { name: 'Alice Johnson', role: 'Engineer', start: '2021-03-15' },
    { name: 'Bob Smith', role: 'Designer', start: '2019-07-01' },
    { name: 'Carla Gomez', role: 'Product Manager', start: '2022-01-10' },
    { name: 'Dev Patel', role: 'QA Analyst', start: '2020-11-23' },
    { name: 'Emma Wilson', role: 'DevOps Engineer', start: '2018-05-07' },
  ];
  sortKey = signal<Key | null>(null);
  dir = signal<'asc' | 'desc'>('asc');

  rows = computed(() => {
    const k = this.sortKey();
    if (!k) return this.data;
    const m = this.dir() === 'asc' ? 1 : -1;
    return [...this.data].sort((a, b) => a[k].localeCompare(b[k]) * m);
  });

  sort(k: Key) {
    if (this.sortKey() === k) this.dir.set(this.dir() === 'asc' ? 'desc' : 'asc');
    else { this.sortKey.set(k); this.dir.set('asc'); }
  }
  ariaSort(k: Key) {
    if (this.sortKey() !== k) return 'none';
    return this.dir() === 'asc' ? 'ascending' : 'descending';
  }
}
