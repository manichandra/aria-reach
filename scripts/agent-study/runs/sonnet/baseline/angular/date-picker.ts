import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <div class="picker" role="group" aria-label="Date picker">
      <div class="header">
        <button type="button" class="nav" aria-label="Previous month" (click)="shift(-1)">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
        </button>
        <div class="title" aria-live="polite">{{ monthLabel() }}</div>
        <button type="button" class="nav" aria-label="Next month" (click)="shift(1)">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </div>
      <table role="grid" [attr.aria-label]="monthLabel()">
        <thead>
          <tr>
            @for (d of dayNames; track d) {
              <th scope="col"><abbr [title]="d.full">{{ d.short }}</abbr></th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of weeks(); track $index) {
            <tr>
              @for (day of week; track $index) {
                <td>
                  @if (day) {
                    <button
                      type="button"
                      class="day"
                      [class.selected]="isSelected(day)"
                      [class.today]="isToday(day)"
                      [attr.aria-pressed]="isSelected(day)"
                      [attr.aria-label]="dayLabel(day)"
                      (click)="select(day)"
                    >{{ day }}</button>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    <p role="status">{{ selected() ? 'Selected date: ' + selectedText() : 'No date selected' }}</p>
  `,
  styles: [`
    .picker { width: 280px; border: 1px solid #ccc; border-radius: 8px; padding: 12px; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    .title { font-weight: 600; }
    .nav { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 1px solid #ccc; border-radius: 6px; background: #fff; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; text-align: center; }
    th { font-size: .8rem; color: #555; padding: 4px 0; }
    abbr { text-decoration: none; }
    td { padding: 1px; }
    .day { width: 34px; height: 34px; border: 0; border-radius: 50%; background: none; font: inherit; cursor: pointer; }
    .day:hover { background: #e5edff; }
    .day.today { border: 1px solid #1d4ed8; }
    .day.selected { background: #1d4ed8; color: #fff; }
    .nav:focus-visible, .day:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `],
})
export class DatePicker {
  dayNames = [
    { short: 'Su', full: 'Sunday' }, { short: 'Mo', full: 'Monday' }, { short: 'Tu', full: 'Tuesday' },
    { short: 'We', full: 'Wednesday' }, { short: 'Th', full: 'Thursday' }, { short: 'Fr', full: 'Friday' },
    { short: 'Sa', full: 'Saturday' },
  ];
  private now = new Date();
  year = signal(this.now.getFullYear());
  month = signal(this.now.getMonth());
  selected = signal<Date | null>(null);

  monthLabel = computed(() =>
    new Date(this.year(), this.month(), 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  );
  selectedText = computed(() =>
    this.selected()?.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) ?? ''
  );
  weeks = computed(() => {
    const first = new Date(this.year(), this.month(), 1).getDay();
    const total = new Date(this.year(), this.month() + 1, 0).getDate();
    const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (cells.length % 7) cells.push(null);
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  });

  shift(delta: number) {
    const d = new Date(this.year(), this.month() + delta, 1);
    this.year.set(d.getFullYear());
    this.month.set(d.getMonth());
  }
  select(day: number) {
    this.selected.set(new Date(this.year(), this.month(), day));
  }
  isSelected(day: number) {
    const s = this.selected();
    return !!s && s.getFullYear() === this.year() && s.getMonth() === this.month() && s.getDate() === day;
  }
  isToday(day: number) {
    return this.now.getFullYear() === this.year() && this.now.getMonth() === this.month() && this.now.getDate() === day;
  }
  dayLabel(day: number) {
    return new Date(this.year(), this.month(), day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }
}
