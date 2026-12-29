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
      <button
        type="button"
        class="field"
        aria-haspopup="dialog"
        [attr.aria-expanded]="isOpen()"
        aria-controls="calendar-panel"
        (click)="isOpen.set(!isOpen())"
      >
        {{ selected() ? formatDate(selected()!) : 'Select a date' }}
      </button>

      @if (isOpen()) {
        <div id="calendar-panel" class="calendar" role="dialog" aria-label="Choose date">
          <div class="header">
            <button type="button" class="nav" aria-label="Previous month" (click)="shiftMonth(-1)">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <span class="month-label" aria-live="polite">{{ monthLabel() }}</span>
            <button type="button" class="nav" aria-label="Next month" (click)="shiftMonth(1)">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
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
                class="day"
                role="gridcell"
                [class.outside]="!day.inMonth"
                [class.selected]="isSameDay(day.date, selected())"
                [class.today]="isSameDay(day.date, today)"
                [attr.aria-selected]="isSameDay(day.date, selected())"
                [attr.aria-label]="formatDate(day.date)"
                (click)="pick(day.date)"
              >
                {{ day.date.getDate() }}
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .date-picker { position: relative; display: inline-block; font-family: system-ui, sans-serif; }
    .field {
      min-width: 200px; padding: 0.5rem 0.75rem; border: 1px solid #767676; border-radius: 4px;
      background: #fff; font: inherit; text-align: left; cursor: pointer;
    }
    button:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .calendar {
      position: absolute; top: calc(100% + 6px); left: 0; z-index: 10; width: 280px; padding: 0.75rem;
      background: #fff; border: 1px solid #c4c4c4; border-radius: 6px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
    }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; }
    .month-label { font-weight: 600; }
    .nav { border: 0; background: none; padding: 0.25rem; cursor: pointer; }
    .weekdays, .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
    .weekdays span { font-size: 0.75rem; color: #555; padding: 0.25rem 0; }
    .day {
      aspect-ratio: 1; border: 0; border-radius: 4px; background: none; font: inherit; cursor: pointer;
    }
    .day:hover { background: #eef3fb; }
    .day.outside { color: #9a9a9a; }
    .day.today { font-weight: 700; }
    .day.selected { background: #0b4ea2; color: #fff; }
  `],
})
export class DatePickerComponent {
  readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly today = new Date();

  readonly isOpen = signal(false);
  readonly selected = signal<Date | null>(null);
  readonly viewMonth = signal(new Date(this.today.getFullYear(), this.today.getMonth(), 1));

  readonly monthLabel = computed(() =>
    this.viewMonth().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  );

  readonly days = computed<CalendarDay[]>(() => {
    const first = this.viewMonth();
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay());
    const result: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      result.push({ date, inMonth: date.getMonth() === first.getMonth() });
    }
    return result;
  });

  shiftMonth(delta: number): void {
    const v = this.viewMonth();
    this.viewMonth.set(new Date(v.getFullYear(), v.getMonth() + delta, 1));
  }

  pick(date: Date): void {
    this.selected.set(date);
    this.viewMonth.set(new Date(date.getFullYear(), date.getMonth(), 1));
    this.isOpen.set(false);
  }

  isSameDay(a: Date, b: Date | null): boolean {
    return !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
}
