import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <div class="picker">
      <label for="dp-input">Date</label>
      <div class="row">
        <input
          id="dp-input"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          placeholder="MM/DD/YYYY"
          aria-describedby="dp-hint dp-error"
          [attr.aria-invalid]="error() ? 'true' : null"
          [value]="inputText()"
          (change)="onTyped($event)"
        />
        <button
          #toggleBtn
          type="button"
          class="icon-btn"
          aria-haspopup="dialog"
          [attr.aria-expanded]="open()"
          [attr.aria-label]="selected() ? 'Change date, ' + longFmt(selected()!) : 'Choose date'"
          (click)="toggle()"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" />
            <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      <p id="dp-hint" class="hint">Format: MM/DD/YYYY</p>
      <p id="dp-error" class="error" role="alert">{{ error() }}</p>

      <div class="dialog" role="dialog" aria-label="Choose date" [hidden]="!open()" (keydown.escape)="close(true)">
        <div class="head">
          <button type="button" class="icon-btn" aria-label="Previous month" (click)="changeMonth(-1)">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <h2 id="dp-heading" aria-live="polite">{{ heading() }}</h2>
          <button type="button" class="icon-btn" aria-label="Next month" (click)="changeMonth(1)">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
        </div>
        <table role="grid" aria-labelledby="dp-heading" (keydown)="onGridKey($event)">
          <thead>
            <tr>
              @for (d of weekdays; track d.full) {
                <th scope="col" [attr.abbr]="d.full"><span aria-hidden="true">{{ d.short }}</span><span class="sr-only">{{ d.full }}</span></th>
              }
            </tr>
          </thead>
          <tbody>
            @for (week of weeks(); track $index) {
              <tr>
                @for (cell of week; track $index) {
                  <td role="gridcell" [attr.aria-selected]="cell && isSelected(cell) ? 'true' : null">
                    @if (cell) {
                      <button
                        type="button"
                        class="day"
                        [class.selected]="isSelected(cell)"
                        [class.today]="isToday(cell)"
                        [attr.tabindex]="same(cell, focused()) ? 0 : -1"
                        [attr.aria-label]="longFmt(cell) + (isToday(cell) ? ', today' : '')"
                        [attr.aria-current]="isToday(cell) ? 'date' : null"
                        (click)="pick(cell)"
                      >{{ cell.getDate() }}</button>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
        <div class="foot">
          <button type="button" class="text-btn" (click)="close(true)">Close</button>
        </div>
      </div>
      <div class="sr-only" role="status" aria-live="polite">{{ announcement() }}</div>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .picker { position: relative; display: inline-block; }
      label { display: block; font-weight: 600; margin-bottom: 0.35rem; }
      .row { display: flex; gap: 0.5rem; align-items: center; }
      input { font: inherit; padding: 0.6rem 0.75rem; min-height: 44px; width: 12rem; box-sizing: border-box; border: 2px solid #4b5563; border-radius: 6px; color: #1f2937; background: #fff; }
      .icon-btn { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; background: #fff; color: #1f2937; border: 2px solid #4b5563; border-radius: 6px; cursor: pointer; }
      .icon-btn:hover { background: #e5e7eb; }
      button:focus-visible, input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .hint { margin: 0.35rem 0 0; font-size: 0.875rem; color: #4b5563; }
      .error { margin: 0.25rem 0 0; min-height: 1.25rem; font-size: 0.875rem; color: #b91c1c; font-weight: 600; }
      .dialog { position: absolute; z-index: 10; top: 100%; left: 0; margin-top: 0.25rem; padding: 0.75rem; background: #fff; border: 1px solid #6b7280; border-radius: 8px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2); width: max-content; }
      .dialog[hidden] { display: none; }
      .head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.5rem; }
      h2 { margin: 0; font-size: 1rem; }
      table { border-collapse: collapse; }
      th { padding: 0.25rem; font-size: 0.8rem; color: #374151; font-weight: 600; }
      td { padding: 1px; text-align: center; }
      .day { width: 40px; height: 40px; font: inherit; background: #fff; color: #1f2937; border: 2px solid transparent; border-radius: 50%; cursor: pointer; }
      .day:hover { background: #e5e7eb; }
      .day.today { border-color: #4b5563; }
      .day.selected { background: #1d4ed8; color: #fff; border-color: #1e3a8a; font-weight: 700; }
      .foot { margin-top: 0.5rem; text-align: right; }
      .text-btn { font: inherit; min-height: 44px; padding: 0 1rem; background: transparent; color: #1d4ed8; text-decoration: underline; border: none; cursor: pointer; }
      .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    `,
  ],
})
export class DatePickerComponent {
  private host = inject(ElementRef) as ElementRef<HTMLElement>;
  @ViewChild('toggleBtn', { static: true }) toggleBtn!: ElementRef<HTMLButtonElement>;

  readonly months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  readonly weekdays = [
    { short: 'Su', full: 'Sunday' }, { short: 'Mo', full: 'Monday' }, { short: 'Tu', full: 'Tuesday' },
    { short: 'We', full: 'Wednesday' }, { short: 'Th', full: 'Thursday' }, { short: 'Fr', full: 'Friday' },
    { short: 'Sa', full: 'Saturday' },
  ];
  private today = new Date();

  open = signal(false);
  selected = signal<Date | null>(null);
  focused = signal<Date>(new Date());
  viewYear = signal(new Date().getFullYear());
  viewMonth = signal(new Date().getMonth());
  inputText = signal('');
  error = signal('');
  announcement = signal('');

  heading = computed(() => this.months[this.viewMonth()] + ' ' + this.viewYear());
  weeks = computed(() => {
    const y = this.viewYear();
    const m = this.viewMonth();
    const lead = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < lead; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(y, m, d));
    while (cells.length % 7) cells.push(null);
    const rows: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  });

  same(a: Date | null, b: Date | null): boolean {
    return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  isSelected(d: Date): boolean { return this.same(d, this.selected()); }
  isToday(d: Date): boolean { return this.same(d, this.today); }
  longFmt(d: Date): string {
    return this.weekdays[d.getDay()].full + ', ' + this.months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  private pad(n: number): string { return n < 10 ? '0' + n : '' + n; }
  private textFmt(d: Date): string { return this.pad(d.getMonth() + 1) + '/' + this.pad(d.getDate()) + '/' + d.getFullYear(); }

  toggle(): void {
    if (this.open()) { this.close(true); return; }
    const start = this.selected() ?? new Date();
    this.setFocused(start);
    this.open.set(true);
    this.focusDay();
  }

  close(returnFocus: boolean): void {
    this.open.set(false);
    if (returnFocus) this.toggleBtn.nativeElement.focus();
  }

  pick(d: Date): void {
    this.selected.set(d);
    this.inputText.set(this.textFmt(d));
    this.error.set('');
    this.announcement.set('Selected ' + this.longFmt(d));
    this.close(true);
  }

  onTyped(e: Event): void {
    const text = (e.target as HTMLInputElement).value.trim();
    this.inputText.set(text);
    if (!text) { this.selected.set(null); this.error.set(''); return; }
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
    if (m) {
      const d = new Date(+m[3], +m[1] - 1, +m[2]);
      if (d.getMonth() === +m[1] - 1 && d.getDate() === +m[2]) {
        this.selected.set(d);
        this.setFocused(d);
        this.inputText.set(this.textFmt(d));
        this.error.set('');
        this.announcement.set('Selected ' + this.longFmt(d));
        return;
      }
    }
    this.selected.set(null);
    this.error.set('Enter a valid date in the format MM/DD/YYYY.');
  }

  changeMonth(delta: number): void {
    const f = this.focused();
    const lastDay = new Date(f.getFullYear(), f.getMonth() + delta + 1, 0).getDate();
    this.setFocused(new Date(f.getFullYear(), f.getMonth() + delta, Math.min(f.getDate(), lastDay)));
  }

  private setFocused(d: Date): void {
    this.focused.set(d);
    this.viewYear.set(d.getFullYear());
    this.viewMonth.set(d.getMonth());
  }

  private focusDay(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLButtonElement>('button.day[tabindex="0"]')?.focus());
  }

  onGridKey(e: KeyboardEvent): void {
    const f = this.focused();
    let next: Date | null = null;
    switch (e.key) {
      case 'ArrowLeft': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() - 1); break;
      case 'ArrowRight': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1); break;
      case 'ArrowUp': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() - 7); break;
      case 'ArrowDown': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 7); break;
      case 'Home': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() - f.getDay()); break;
      case 'End': next = new Date(f.getFullYear(), f.getMonth(), f.getDate() + (6 - f.getDay())); break;
      case 'PageUp':
      case 'PageDown': {
        const delta = (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1);
        const last = new Date(f.getFullYear(), f.getMonth() + delta + 1, 0).getDate();
        next = new Date(f.getFullYear(), f.getMonth() + delta, Math.min(f.getDate(), last));
        break;
      }
    }
    if (next) {
      e.preventDefault();
      this.setFocused(next);
      this.focusDay();
    }
  }
}
