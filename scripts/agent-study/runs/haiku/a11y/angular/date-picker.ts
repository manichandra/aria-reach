import { ChangeDetectorRef, Component, ElementRef, QueryList, ViewChildren } from '@angular/core';

/**
 * Month calendar date picker using the WAI-ARIA APG grid pattern. A single
 * gridcell is in the tab order (roving tabindex). Arrow keys move by day and
 * week, PageUp/PageDown change month, Home/End go to start/end of the week,
 * Enter/Space select the focused day.
 */
@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <div class="date-picker">
      <div class="dp-header">
        <button
          type="button"
          class="nav-btn"
          aria-label="Previous month"
          (click)="shiftMonth(-1)"
        >
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" />
          </svg>
        </button>
        <h2 id="dp-month" aria-live="polite">{{ monthLabel }}</h2>
        <button
          type="button"
          class="nav-btn"
          aria-label="Next month"
          (click)="shiftMonth(1)"
        >
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
            <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" />
          </svg>
        </button>
      </div>

      <table role="grid" aria-labelledby="dp-month" class="dp-grid">
        <thead>
          <tr>
            @for (day of weekdays; track day) {
              <th scope="col" [attr.abbr]="day">{{ day.slice(0, 2) }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of weeks; track $index) {
            <tr>
              @for (day of week; track $index) {
                @if (day) {
                  <td
                    #cell
                    role="gridcell"
                    class="day"
                    [attr.data-date]="iso(day)"
                    [attr.aria-label]="fullLabel(day)"
                    [attr.aria-selected]="isSelected(day)"
                    [attr.tabindex]="isSameDay(day, focusDate) ? 0 : -1"
                    [class.selected]="isSelected(day)"
                    [class.today]="isSameDay(day, today)"
                    (click)="selectDay(day)"
                    (keydown)="onKeydown($event, day)"
                  >
                    {{ day.getDate() }}
                  </td>
                } @else {
                  <td class="empty" role="gridcell" aria-hidden="true"></td>
                }
              }
            </tr>
          }
        </tbody>
      </table>

      <p class="selection" role="status" aria-live="polite">
        {{ selected ? 'Selected: ' + fullLabel(selected) : 'No date selected.' }}
      </p>
    </div>
  `,
  styles: [`
    .date-picker {
      max-width: 22rem;
      color: #1a1a1a;
      font-family: system-ui, sans-serif;
    }
    .dp-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .dp-header h2 {
      font-size: 1.125rem;
      margin: 0;
    }
    .nav-btn {
      display: inline-flex;
      padding: 0.25rem;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    button:focus-visible,
    td.day:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 1px;
    }
    .dp-grid {
      width: 100%;
      border-collapse: collapse;
      text-align: center;
    }
    .dp-grid th {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem;
      color: #1a1a1a;
    }
    td.day {
      padding: 0.5rem 0;
      cursor: pointer;
      border-radius: 4px;
    }
    td.day:hover {
      background: #e5e5e5;
    }
    td.day.today {
      font-weight: 700;
      text-decoration: underline;
    }
    td.day.selected {
      background: #1a4480;
      color: #ffffff;
    }
    .selection {
      font-size: 0.875rem;
      margin-top: 0.75rem;
    }
  `],
})
export class DatePickerComponent {
  @ViewChildren('cell') cells!: QueryList<ElementRef<HTMLTableCellElement>>;

  readonly weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  readonly today = this.startOfDay(new Date());

  focusDate: Date = this.today;
  selected: Date | null = null;
  viewYear = this.today.getFullYear();
  viewMonth = this.today.getMonth();
  weeks: (Date | null)[][] = [];

  constructor(private cdr: ChangeDetectorRef) {
    this.buildWeeks();
  }

  get monthLabel(): string {
    return new Date(this.viewYear, this.viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  shiftMonth(delta: number): void {
    const d = new Date(this.viewYear, this.viewMonth + delta, 1);
    this.viewYear = d.getFullYear();
    this.viewMonth = d.getMonth();
    this.buildWeeks();
  }

  selectDay(day: Date): void {
    this.selected = day;
    this.focusDate = day;
  }

  onKeydown(event: KeyboardEvent, day: Date): void {
    let target: Date | null = null;

    switch (event.key) {
      case 'ArrowLeft': target = this.addDays(day, -1); break;
      case 'ArrowRight': target = this.addDays(day, 1); break;
      case 'ArrowUp': target = this.addDays(day, -7); break;
      case 'ArrowDown': target = this.addDays(day, 7); break;
      case 'Home': target = this.addDays(day, -day.getDay()); break;
      case 'End': target = this.addDays(day, 6 - day.getDay()); break;
      case 'PageUp': target = this.addMonths(day, -1); break;
      case 'PageDown': target = this.addMonths(day, 1); break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectDay(day);
        return;
      default:
        return;
    }

    event.preventDefault();
    this.focusDate = target;
    if (target.getMonth() !== this.viewMonth || target.getFullYear() !== this.viewYear) {
      this.viewYear = target.getFullYear();
      this.viewMonth = target.getMonth();
      this.buildWeeks();
    }
    this.cdr.detectChanges();
    this.cells
      .find((c) => c.nativeElement.dataset['date'] === this.iso(target))
      ?.nativeElement.focus();
  }

  isSelected(day: Date): boolean {
    return !!this.selected && this.isSameDay(day, this.selected);
  }

  isSameDay(a: Date | null, b: Date | null): boolean {
    return !!a && !!b && a.toDateString() === b.toDateString();
  }

  iso(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  fullLabel(d: Date): string {
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  private buildWeeks(): void {
    const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1);
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const cells: (Date | null)[] = [];

    for (let i = 0; i < firstOfMonth.getDay(); i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(this.viewYear, this.viewMonth, d));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    this.weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
      this.weeks.push(cells.slice(i, i + 7));
    }
  }

  private addDays(d: Date, n: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  private addMonths(d: Date, n: number): Date {
    const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay));
  }

  private startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
}
