import { Component, computed, signal } from '@angular/core';

type Key = 'name' | 'role' | 'start';

@Component({
  selector: 'app-sortable-table',
  standalone: true,
  template: `
    <table>
      <caption>Employees. Use the column header buttons to sort.</caption>
      <thead>
        <tr>
          @for (c of cols; track c.key) {
            <th scope="col" [attr.aria-sort]="ariaSort(c.key)">
              <button type="button" class="sort" (click)="sortBy(c.key)">
                {{ c.label }}
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                  <path d="M7 2l3.5 4h-7z" [attr.fill]="sortKey() === c.key && dir() === 'asc' ? 'currentColor' : '#9ca3af'" />
                  <path d="M7 12L3.5 8h7z" [attr.fill]="sortKey() === c.key && dir() === 'desc' ? 'currentColor' : '#9ca3af'" />
                </svg>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (r of rows(); track r.name) {
          <tr>
            <th scope="row">{{ r.name }}</th>
            <td>{{ r.role }}</td>
            <td><time [attr.datetime]="r.start">{{ fmt(r.start) }}</time></td>
          </tr>
        }
      </tbody>
    </table>
    <div class="sr-only" role="status" aria-live="polite">{{ announcement() }}</div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      table { width: 100%; max-width: 36rem; border-collapse: collapse; }
      caption { text-align: left; font-weight: 600; padding-bottom: 0.5rem; }
      th, td { text-align: left; padding: 0.6rem 0.75rem; border-bottom: 1px solid #6b7280; }
      thead th { background: #f3f4f6; border-bottom: 2px solid #374151; padding: 0; }
      tbody th { font-weight: 600; }
      .sort { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; width: 100%; min-height: 44px; padding: 0.6rem 0.75rem; font: inherit; font-weight: 700; color: #1f2937; background: transparent; border: none; cursor: pointer; text-align: left; }
      .sort:hover { background: #e5e7eb; }
      .sort:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
      th[aria-sort='ascending'], th[aria-sort='descending'] { background: #dbeafe; }
      .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    `,
  ],
})
export class SortableTableComponent {
  cols: { key: Key; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'start', label: 'Start date' },
  ];
  data = [
    { name: 'Alice Johnson', role: 'Engineer', start: '2019-03-11' },
    { name: 'Bob Martinez', role: 'Designer', start: '2021-07-26' },
    { name: 'Carla Nguyen', role: 'Product Manager', start: '2018-01-15' },
    { name: 'David Okafor', role: 'Analyst', start: '2022-10-03' },
    { name: 'Eve Schmidt', role: 'Engineer', start: '2020-05-18' },
  ];

  sortKey = signal<Key | null>(null);
  dir = signal<'asc' | 'desc'>('asc');
  announcement = signal('');

  rows = computed(() => {
    const k = this.sortKey();
    if (!k) return this.data;
    const m = this.dir() === 'asc' ? 1 : -1;
    return [...this.data].sort((a, b) => a[k].localeCompare(b[k]) * m);
  });

  ariaSort(k: Key): string | null {
    if (this.sortKey() !== k) return null;
    return this.dir() === 'asc' ? 'ascending' : 'descending';
  }

  sortBy(k: Key): void {
    if (this.sortKey() === k) this.dir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { this.sortKey.set(k); this.dir.set('asc'); }
    const label = this.cols.find((c) => c.key === k)!.label;
    this.announcement.set('Sorted by ' + label + ', ' + (this.dir() === 'asc' ? 'ascending' : 'descending'));
  }

  fmt(iso: string): string {
    return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
}
