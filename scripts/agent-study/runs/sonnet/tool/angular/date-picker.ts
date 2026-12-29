import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <div class="picker" role="group" aria-label="Choose date">
      <div class="header">
        <button type="button" class="nav" aria-label="Previous month" (click)="shift(-1)">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <h2 id="cal-heading" aria-live="polite">{{ monthLabel() }}</h2>
        <button type="button" class="nav" aria-label="Next month" (click)="shift(1)">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
      <table role="grid" aria-labelledby="cal-heading">
        <thead>
          <tr>
            @for (d of weekdays; track d.abbr) {
              <th scope="col"><abbr [title]="d.full">{{ d.abbr }}</abbr></th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of weeks(); track $index) {
            <tr>
              @for (day of week; track $index) {
                <td [attr.aria-selected]="day ? isSelected(day) : null">
                  @if (day) {
                    <button
                      type="button"
                      class="day"
                      [class.selected]="isSelected(day)"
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
    <p role="status">{{ selected() ? 'Selected date: ' + selectedLabel() : 'No date selected.' }}</p>
  `,
  styles: [`
    .picker { display: inline-block; border: 1px solid #888; border-radius: 8px; padding: 12px; background: #fff; color: #111; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    h2 { font-size: 1rem; margin: 0; }
    .nav { display: inline-flex; padding: 6px; border: 1px solid #888; border-radius: 6px; background: #fff; color: #111; cursor: pointer; }
    table { border-collapse: collapse; }
    th { font-size: .8rem; padding: 4px; }
    abbr { text-decoration: none; }
    td { padding: 2px; text-align: center; }
    .day { width: 36px; height: 36px; border: 1px solid transparent; border-radius: 50%; background: transparent; color: #111; font: inherit; cursor: pointer; }
    .day:hover { background: #e5e7eb; }
    .day.selected { background: #1a56db; color: #fff; }
    button:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
  `],
})
export class DatePickerComponent {
  weekdays = [
    { abbr: 'Su', full: 'Sunday' }, { abbr: 'Mo', full: 'Monday' }, { abbr: 'Tu', full: 'Tuesday' },
    { abbr: 'We', full: 'Wednesday' }, { abbr: 'Th', full: 'Thursday' }, { abbr: 'Fr', full: 'Friday' },
    { abbr: 'Sa', full: 'Saturday' },
  ];
  view = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  selected = signal<Date | null>(null);

  monthLabel = computed(() =>
    this.view().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  );

  selectedLabel = computed(() =>
    this.selected()?.toLocaleDateString('en-US', { dateStyle: 'full' }) ?? ''
  );

  weeks = computed(() => {
    const v = this.view();
    const first = new Date(v.getFullYear(), v.getMonth(), 1).getDay();
    const total = new Date(v.getFullYear(), v.getMonth() + 1, 0).getDate();
    const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (cells.length % 7) cells.push(null);
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  });

  shift(delta: number) {
    const v = this.view();
    this.view.set(new Date(v.getFullYear(), v.getMonth() + delta, 1));
  }

  select(day: number) {
    const v = this.view();
    this.selected.set(new Date(v.getFullYear(), v.getMonth(), day));
  }

  isSelected(day: number) {
    const s = this.selected();
    const v = this.view();
    return !!s && s.getDate() === day && s.getMonth() === v.getMonth() && s.getFullYear() === v.getFullYear();
  }

  dayLabel(day: number) {
    const v = this.view();
    return new Date(v.getFullYear(), v.getMonth(), day).toLocaleDateString('en-US', { dateStyle: 'full' });
  }
}
