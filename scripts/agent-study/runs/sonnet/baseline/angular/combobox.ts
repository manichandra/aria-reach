import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-combobox',
  standalone: true,
  template: `
    <div class="field">
      <label for="state-input">US state</label>
      <div class="box">
        <input
          id="state-input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="state-list"
          [attr.aria-expanded]="open() && filtered().length > 0"
          [attr.aria-activedescendant]="active() >= 0 ? 'state-opt-' + active() : null"
          [value]="query()"
          (input)="onInput($any($event.target).value)"
          (keydown)="onKey($event)"
          (focus)="open.set(true)"
          (blur)="onBlur()"
        />
        @if (open() && filtered().length > 0) {
          <ul id="state-list" role="listbox" aria-label="US states">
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
      <div class="sr-only" role="status" aria-live="polite">{{ open() ? filtered().length + ' results available' : '' }}</div>
      @if (selected()) {
        <p>Selected: <strong>{{ selected() }}</strong></p>
      }
    </div>
  `,
  styles: [`
    .field { max-width: 300px; }
    label { display: block; margin-bottom: 4px; font-weight: 600; }
    .box { position: relative; }
    input { width: 100%; box-sizing: border-box; font: inherit; padding: 8px 10px; border: 1px solid #888; border-radius: 6px; }
    input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
    ul { position: absolute; left: 0; right: 0; margin: 4px 0 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #ccc; border-radius: 6px; max-height: 220px; overflow-y: auto; box-shadow: 0 6px 20px rgba(0,0,0,.15); z-index: 10; }
    li { padding: 6px 10px; border-radius: 4px; cursor: pointer; }
    li.active, li:hover { background: #e5edff; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  `],
})
export class Combobox {
  states = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas',
    'Kentucky', 'Louisiana', 'Maine', 'Maryland',
  ];
  query = signal('');
  open = signal(false);
  active = signal(-1);
  selected = signal('');
  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.states.filter((s) => s.toLowerCase().includes(q));
  });

  onInput(v: string) {
    this.query.set(v);
    this.selected.set('');
    this.open.set(true);
    this.active.set(this.filtered().length ? 0 : -1);
  }
  pick(s: string) {
    this.query.set(s);
    this.selected.set(s);
    this.open.set(false);
    this.active.set(-1);
  }
  onBlur() {
    this.open.set(false);
  }
  onKey(e: KeyboardEvent) {
    const n = this.filtered().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.open.set(true);
      if (n) this.active.set((this.active() + 1) % n);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.open.set(true);
      if (n) this.active.set((this.active() - 1 + n) % n);
    } else if (e.key === 'Enter') {
      if (this.open() && this.active() >= 0) {
        e.preventDefault();
        this.pick(this.filtered()[this.active()]);
      }
    } else if (e.key === 'Escape') {
      this.open.set(false);
    }
  }
}
