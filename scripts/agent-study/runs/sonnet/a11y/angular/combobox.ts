import { Component, computed, signal } from '@angular/core';

const STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
  'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
];

@Component({
  selector: 'app-combobox',
  standalone: true,
  template: `
    <div class="field">
      <label for="cb-input" id="cb-label">State</label>
      <div class="control">
        <input
          id="cb-input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="cb-list"
          aria-describedby="cb-hint"
          [attr.aria-expanded]="expanded()"
          [attr.aria-activedescendant]="expanded() && active() >= 0 ? 'cb-opt-' + active() : null"
          [value]="query()"
          (input)="onInput($event)"
          (keydown)="onKey($event)"
          (blur)="close()"
          (click)="openList()"
        />
        <svg class="chev" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <ul id="cb-list" role="listbox" aria-labelledby="cb-label" [hidden]="!expanded()">
          @for (s of filtered(); track s; let i = $index) {
            <li
              role="option"
              [id]="'cb-opt-' + i"
              [attr.aria-selected]="active() === i"
              [class.active]="active() === i"
              (mousedown)="$event.preventDefault()"
              (click)="choose(s)"
            >{{ s }}</li>
          }
        </ul>
      </div>
      <p id="cb-hint" class="hint">Type to filter, then use the arrow keys and Enter to choose a state.</p>
      <div class="sr-only" role="status" aria-live="polite">{{ announcement() }}</div>
      @if (noResults()) {
        <p class="hint">No states match "{{ query() }}".</p>
      }
      @if (selected()) {
        <p class="selected">Selected state: <strong>{{ selected() }}</strong></p>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; max-width: 20rem; }
      label { display: block; font-weight: 600; margin-bottom: 0.35rem; }
      .control { position: relative; }
      input {
        width: 100%; box-sizing: border-box; font: inherit; padding: 0.6rem 2.2rem 0.6rem 0.75rem; min-height: 44px;
        color: #1f2937; background: #fff; border: 2px solid #4b5563; border-radius: 6px;
      }
      input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .chev { position: absolute; right: 0.75rem; top: 15px; pointer-events: none; color: #374151; }
      ul {
        position: absolute; left: 0; right: 0; top: calc(100% + 2px); z-index: 10; margin: 0; padding: 0.25rem; list-style: none;
        max-height: 14rem; overflow-y: auto; background: #fff; border: 1px solid #6b7280; border-radius: 6px;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }
      ul[hidden] { display: none; }
      li { padding: 0.55rem 0.75rem; border-radius: 4px; cursor: pointer; }
      li:hover { background: #e5e7eb; }
      li.active { background: #1d4ed8; color: #fff; }
      .hint { font-size: 0.875rem; color: #4b5563; margin: 0.4rem 0 0; }
      .selected { margin: 0.5rem 0 0; }
      .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    `,
  ],
})
export class ComboboxComponent {
  query = signal('');
  expanded = signal(false);
  active = signal(-1);
  selected = signal('');
  announcement = signal('');

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? STATES.filter((s) => s.toLowerCase().includes(q)) : STATES;
  });
  noResults = computed(() => this.query().trim().length > 0 && this.filtered().length === 0);

  onInput(e: Event): void {
    this.query.set((e.target as HTMLInputElement).value);
    this.selected.set('');
    this.active.set(this.filtered().length ? 0 : -1);
    this.expanded.set(this.filtered().length > 0);
    this.announce();
  }

  openList(): void {
    if (!this.expanded() && this.filtered().length) {
      this.expanded.set(true);
      this.announce();
    }
  }

  close(): void {
    this.expanded.set(false);
    this.active.set(-1);
  }

  announce(): void {
    const n = this.filtered().length;
    this.announcement.set(n === 0 ? 'No results' : n + (n === 1 ? ' result' : ' results') + ' available');
  }

  choose(s: string): void {
    this.query.set(s);
    this.selected.set(s);
    this.close();
    this.announcement.set(s + ' selected');
  }

  onKey(e: KeyboardEvent): void {
    const n = this.filtered().length;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this.expanded()) { this.openList(); this.active.set(n ? 0 : -1); }
        else this.active.set(n ? (this.active() + 1) % n : -1);
        this.scroll();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this.expanded()) { this.openList(); this.active.set(n ? n - 1 : -1); }
        else this.active.set(n ? (this.active() - 1 + n) % n : -1);
        this.scroll();
        break;
      case 'Enter':
        if (this.expanded() && this.active() >= 0) {
          e.preventDefault();
          this.choose(this.filtered()[this.active()]);
        }
        break;
      case 'Escape':
        if (this.expanded()) { e.preventDefault(); this.close(); }
        else if (this.query()) { this.query.set(''); this.selected.set(''); }
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  private scroll(): void {
    setTimeout(() => document.getElementById('cb-opt-' + this.active())?.scrollIntoView({ block: 'nearest' }));
  }
}
