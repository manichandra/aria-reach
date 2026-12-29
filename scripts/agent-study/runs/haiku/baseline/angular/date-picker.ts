import { Component, computed, signal } from '@angular/core';

interface CalendarDay {
  date: Date;
  inMonth: boolean;
}

@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <div class="date-picker">
      <div class="header">
        <button type="button" class="nav" aria-label="Previous month" (click)="prevMonth()">&#8249;</button>
        <span class="month-label" aria-live="polite">{{ monthLabel() }}</span>
        <button type="button" class="nav" aria-label="Next month" (click)="nextMonth()">&#8250;</button>
      </div>

      <div class="weekdays" aria-hidden="true">
        @for (d of weekdays; track d) {
          <span>{{ d }}</span>
        }
      </div>

      <div class="grid" role="grid" [attr.aria-label]="monthLabel()">
        @for (day of days(); track day.date.getTime()) {
          <button
            type="button"
            role="gridcell"
            class="day"
            [class.outside]="!day.inMonth"
            [class.today]="isToday(day.date)"
            [class.selected]="isSelected(day.date)"
            [attr.aria-selected]="isSelected(day.date)"
            [attr.aria-label]="formatLong(day.date)"
            (click)="selectDay(day)"
          >
            {{ day.date.getDate() }}
          </button>
        }
      </div>

      <p class="value">
        {{ selected() ? 'Selected: ' + formatLong(selected()!) : 'No date selected' }}
      </p>
    </div>
  `,
  styles: [`
    .date-picker {
      width: 300px;
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fff;
      font-family: system-ui, sans-serif;
    }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .month-label { font-weight: 600; }
    .nav {
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      border-radius: 50%;
      font-size: 1.25rem;
      cursor: pointer;
    }
    .nav:hover { background: #f0f0f0; }
    .weekdays, .grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
      text-align: center;
    }
    .weekdays span { font-size: 0.75rem; color: #666; padding: 4px 0; }
    .day {
      height: 36px;
      border: none;
      background: none;
      border-radius: 50%;
      cursor: pointer;
      font: inherit;
    }
    .day:hover { background: #e8f0fe; }
    .day.outside { color: #aaa; }
    .day.today { font-weight: 700; border: 1px solid #1a73e8; }
    .day.selected { background: #1a73e8; color: #fff; }
    .day:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .value { margin: 10px 0 0; font-size: 0.875rem; color: #333; }
  `],
})
export class DatePickerComponent {
  readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly today = new Date();
  readonly viewYear = signal(this.today.getFullYear());
  readonly viewMonth = signal(this.today.getMonth());
  readonly selected = signal<Date | null>(null);

  readonly monthLabel = computed(() =>
    new Date(this.viewYear(), this.viewMonth(), 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
  );

  // Six weeks (42 cells) so the grid height stays constant
  readonly days = computed<CalendarDay[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    const cells: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      cells.push({ date, inMonth: date.getMonth() === month });
    }
    return cells;
  });

  prevMonth(): void {
    const d = new Date(this.viewYear(), this.viewMonth() - 1, 1);
    this.viewYear.set(d.getFullYear());
    this.viewMonth.set(d.getMonth());
  }

  nextMonth(): void {
    const d = new Date(this.viewYear(), this.viewMonth() + 1, 1);
    this.viewYear.set(d.getFullYear());
    this.viewMonth.set(d.getMonth());
  }

  selectDay(day: CalendarDay): void {
    this.selected.set(day.date);
    if (!day.inMonth) {
      this.viewYear.set(day.date.getFullYear());
      this.viewMonth.set(day.date.getMonth());
    }
  }

  isToday(date: Date): boolean {
    return this.sameDay(date, this.today);
  }

  isSelected(date: Date): boolean {
    const s = this.selected();
    return !!s && this.sameDay(date, s);
  }

  formatLong(date: Date): string {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
}
