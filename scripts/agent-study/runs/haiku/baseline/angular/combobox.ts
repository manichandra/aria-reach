import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-combobox',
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
        placeholder="Start typing a state"
      />

      @if (isOpen() && filtered().length > 0) {
        <ul id="state-listbox" role="listbox" class="listbox">
          @for (state of filtered(); track state; let i = $index) {
            <li
              role="option"
              [id]="'state-option-' + i"
              [attr.aria-selected]="i === activeIndex()"
              [class.active]="i === activeIndex()"
              (mousedown)="select(state, $event)"
            >
              {{ state }}
            </li>
          }
        </ul>
      } @else if (isOpen() && query() && filtered().length === 0) {
        <div class="empty">No matching states</div>
      }

      @if (selected()) {
        <p class="selection">Selected: {{ selected() }}</p>
      }
    </div>
  `,
  styles: [`
    .combobox { position: relative; width: 280px; font-family: system-ui, sans-serif; }
    .label { display: block; margin-bottom: 4px; font-weight: 600; }
    input {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      font: inherit;
      border: 1px solid #888;
      border-radius: 4px;
    }
    input:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .listbox {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      max-height: 240px;
      overflow-y: auto;
      margin: 4px 0 0;
      padding: 0;
      list-style: none;
      background: #fff;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
      z-index: 10;
    }
    .listbox li { padding: 8px 10px; cursor: pointer; }
    .listbox li.active, .listbox li:hover { background: #e8f0fe; }
    .empty {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      padding: 8px 10px;
      background: #fff;
      border: 1px solid #ccc;
      color: #666;
    }
    .selection { margin-top: 12px; color: #333; }
  `],
})
export class ComboboxComponent {
  readonly states: string[] = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
    'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
    'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
    'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
  ];

  readonly query = signal('');
  readonly isOpen = signal(false);
  readonly activeIndex = signal(-1);
  readonly selected = signal<string | null>(null);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.states.filter((s) => s.toLowerCase().includes(q)) : this.states;
  });

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.isOpen.set(true);
    this.activeIndex.set(-1);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.filtered().length;
    if (!this.isOpen() || count === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.set((this.activeIndex() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.set((this.activeIndex() - 1 + count) % count);
        break;
      case 'Enter': {
        const idx = this.activeIndex();
        if (idx >= 0) {
          event.preventDefault();
          this.select(this.filtered()[idx]);
        }
        break;
      }
      case 'Escape':
        this.isOpen.set(false);
        break;
    }
  }

  select(state: string, event?: Event): void {
    event?.preventDefault();
    this.selected.set(state);
    this.query.set(state);
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  onBlur(): void {
    // Delay so a click on an option registers before the list closes
    setTimeout(() => this.isOpen.set(false), 150);
  }
}
