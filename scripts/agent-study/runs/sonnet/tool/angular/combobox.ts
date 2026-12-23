import { Component, computed, signal } from '@angular/core';

const STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
];

@Component({
  selector: 'app-combobox',
  standalone: true,
  template: `
    <div class="field">
      <label for="state-input">State</label>
      <div class="control">
        <input
          id="state-input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="state-listbox"
          [attr.aria-expanded]="open()"
          [attr.aria-activedescendant]="open() && active() >= 0 ? 'state-opt-' + active() : null"
          [value]="query()"
          (input)="onInput($event)"
          (keydown)="onKey($event)"
          (blur)="open.set(false)"
        />
        @if (open()) {
          <ul id="state-listbox" role="listbox" aria-label="States">
            @for (s of filtered(); track s; let i = $index) {
              <li
                role="option"
                [id]="'state-opt-' + i"
                [attr.aria-selected]="i === active()"
                [class.active]="i === active()"
                (mousedown)="$event.preventDefault(); pick(s)"
              >{{ s }}</li>
            }
          </ul>
        }
      </div>
      <p class="sr-only" role="status" aria-live="polite">{{ statusText() }}</p>
      @if (selected()) {
        <p>Selected: <strong>{{ selected() }}</strong></p>
      }
    </div>
  `,
  styles: [`
    .field { max-width: 280px; }
    label { display: block; margin-bottom: 4px; font-weight: 600; }
    .control { position: relative; }
    input { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #555; border-radius: 6px; font: inherit; }
    input:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    ul { position: absolute; left: 0; right: 0; margin: 2px 0 0; padding: 0; list-style: none; background: #fff; border: 1px solid #888; border-radius: 6px; max-height: 200px; overflow: auto; z-index: 10; }
    li { padding: 8px; cursor: pointer; color: #111; }
    li.active { background: #1a56db; color: #fff; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  `],
})
export class ComboboxComponent {
  query = signal('');
  open = signal(false);
  active = signal(-1);
  selected = signal('');

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return STATES.filter((s) => s.toLowerCase().includes(q));
  });

  statusText = computed(() =>
    this.open() ? `${this.filtered().length} suggestion${this.filtered().length === 1 ? '' : 's'} available.` : ''
  );

  onInput(e: Event) {
    this.query.set((e.target as HTMLInputElement).value);
    this.open.set(true);
    this.active.set(this.filtered().length ? 0 : -1);
  }

  pick(s: string) {
    this.selected.set(s);
    this.query.set(s);
    this.open.set(false);
  }

  onKey(e: KeyboardEvent) {
    const n = this.filtered().length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this.open()) { this.open.set(true); this.active.set(n ? 0 : -1); }
        else this.active.update((a) => (n ? (a + 1) % n : -1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.active.update((a) => (n ? (a - 1 + n) % n : -1));
        break;
      case 'Enter':
        if (this.open() && this.active() >= 0) {
          e.preventDefault();
          this.pick(this.filtered()[this.active()]);
        }
        break;
      case 'Escape':
        this.open.set(false);
        break;
    }
  }
}
