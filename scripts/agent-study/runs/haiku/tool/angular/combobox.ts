import { Component, computed, signal } from '@angular/core';

const US_STATES: string[] = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
  'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
  'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
];

@Component({
  selector: 'app-state-combobox',
  standalone: true,
  template: `
    <div class="combobox">
      <label for="state-input" class="label">State</label>
      <input
        id="state-input"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-controls="state-listbox"
        [attr.aria-expanded]="isOpen() && filtered().length > 0"
        [attr.aria-activedescendant]="activeIndex() >= 0 ? 'state-option-' + activeIndex() : null"
        [value]="query()"
        (input)="onInput($event)"
        (focus)="isOpen.set(true)"
        (blur)="onBlur()"
        (keydown)="onKeydown($event)"
      />

      @if (isOpen() && filtered().length > 0) {
        <ul id="state-listbox" class="listbox" role="listbox" aria-label="States">
          @for (state of filtered(); track state; let i = $index) {
            <li
              [id]="'state-option-' + i"
              role="option"
              [attr.aria-selected]="i === activeIndex()"
              [class.active]="i === activeIndex()"
              (mousedown)="choose(state); $event.preventDefault()"
              (mouseenter)="activeIndex.set(i)"
            >
              {{ state }}
            </li>
          }
        </ul>
      } @else if (isOpen() && query() && filtered().length === 0) {
        <p class="empty" role="status">No matching states</p>
      }

      @if (selected()) {
        <p class="result">Selected: {{ selected() }}</p>
      }
    </div>
  `,
  styles: [`
    .combobox { position: relative; width: 280px; font-family: system-ui, sans-serif; }
    .label { display: block; margin-bottom: 0.35rem; font-weight: 600; }
    input {
      width: 100%; box-sizing: border-box; padding: 0.5rem 0.6rem;
      border: 1px solid #767676; border-radius: 4px; font: inherit;
    }
    input:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .listbox {
      position: absolute; top: 100%; left: 0; right: 0; z-index: 5; max-height: 220px;
      margin: 4px 0 0; padding: 0; overflow-y: auto; list-style: none;
      background: #fff; border: 1px solid #767676; border-radius: 4px;
    }
    .listbox li { padding: 0.45rem 0.6rem; cursor: pointer; }
    .listbox li.active { background: #0b4ea2; color: #fff; }
    .empty { margin: 4px 0 0; color: #555; font-size: 0.9rem; }
    .result { margin-top: 0.75rem; }
  `],
})
export class StateComboboxComponent {
  readonly states = US_STATES;
  readonly query = signal('');
  readonly selected = signal<string | null>(null);
  readonly isOpen = signal(false);
  readonly activeIndex = signal(-1);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.states.filter((s) => s.toLowerCase().includes(q)) : this.states;
  });

  onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.isOpen.set(true);
    this.activeIndex.set(-1);
  }

  onKeydown(event: KeyboardEvent): void {
    const options = this.filtered();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.set(Math.min(this.activeIndex() + 1, options.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.set(Math.max(this.activeIndex() - 1, 0));
        break;
      case 'Enter':
        if (this.isOpen() && this.activeIndex() >= 0 && options[this.activeIndex()]) {
          event.preventDefault();
          this.choose(options[this.activeIndex()]);
        }
        break;
      case 'Escape':
        this.isOpen.set(false);
        this.activeIndex.set(-1);
        break;
    }
  }

  choose(state: string): void {
    this.selected.set(state);
    this.query.set(state);
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  onBlur(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }
}
