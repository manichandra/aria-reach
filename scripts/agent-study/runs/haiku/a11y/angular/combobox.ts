import { Component } from '@angular/core';

const US_STATES: string[] = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
  'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
  'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
];

/**
 * Autocomplete combobox following the WAI-ARIA APG combobox (list autocomplete)
 * pattern. Focus stays in the input; aria-activedescendant tracks the
 * highlighted option. Results count is announced through a live region.
 */
@Component({
  selector: 'app-combobox',
  standalone: true,
  template: `
    <div class="combo">
      <label for="state-input" id="state-label">US state</label>

      <div class="combo-wrap">
        <input
          id="state-input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="state-listbox"
          [attr.aria-expanded]="isOpen"
          [attr.aria-activedescendant]="activeIndex >= 0 ? 'state-opt-' + activeIndex : null"
          [value]="query"
          (input)="onInput($event)"
          (keydown)="onKeydown($event)"
          (blur)="close()"
        />
        <svg aria-hidden="true" focusable="false" class="caret" viewBox="0 0 24 24" width="18" height="18">
          <path d="M7 10l5 5 5-5z" fill="currentColor" />
        </svg>
      </div>

      <ul
        id="state-listbox"
        role="listbox"
        aria-labelledby="state-label"
        class="listbox"
        [hidden]="!isOpen"
      >
        @for (state of filtered; track state; let i = $index) {
          <li
            role="option"
            [id]="'state-opt-' + i"
            [attr.aria-selected]="i === activeIndex"
            [class.active]="i === activeIndex"
            (mousedown)="$event.preventDefault(); choose(state)"
          >
            {{ state }}
          </li>
        }
      </ul>

      <p class="results" role="status" aria-live="polite">{{ resultsText }}</p>
    </div>
  `,
  styles: [`
    .combo {
      position: relative;
      max-width: 20rem;
      color: #1a1a1a;
    }
    label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    .combo-wrap {
      position: relative;
    }
    input {
      width: 100%;
      box-sizing: border-box;
      font: inherit;
      padding: 0.5rem 2.25rem 0.5rem 0.5rem;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
    }
    input:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .caret {
      position: absolute;
      right: 0.5rem;
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
    }
    .listbox {
      position: absolute;
      z-index: 10;
      left: 0;
      right: 0;
      max-height: 16rem;
      overflow-y: auto;
      margin: 0.25rem 0 0;
      padding: 0;
      list-style: none;
      background: #ffffff;
      border: 1px solid #757575;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .listbox li {
      padding: 0.5rem;
      cursor: pointer;
    }
    .listbox li.active {
      background: #1a4480;
      color: #ffffff;
    }
    .results {
      font-size: 0.875rem;
      margin: 0.5rem 0 0;
    }
  `],
})
export class ComboboxComponent {
  readonly allStates = US_STATES;
  filtered: string[] = [...US_STATES];

  query = '';
  selected: string | null = null;
  isOpen = false;
  activeIndex = -1;

  get resultsText(): string {
    if (!this.isOpen) {
      return this.selected ? `Selected: ${this.selected}.` : '';
    }
    if (this.filtered.length === 0) {
      return 'No matching states.';
    }
    return `${this.filtered.length} ${this.filtered.length === 1 ? 'result' : 'results'} available.`;
  }

  onInput(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    const term = this.query.trim().toLowerCase();
    this.filtered = this.allStates.filter((s) => s.toLowerCase().includes(term));
    this.isOpen = true;
    this.activeIndex = -1;
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.filtered.length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen = true;
        if (count) {
          this.activeIndex = (this.activeIndex + 1) % count;
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.isOpen = true;
        if (count) {
          this.activeIndex = this.activeIndex <= 0 ? count - 1 : this.activeIndex - 1;
        }
        break;
      case 'Enter':
        if (this.isOpen && this.activeIndex >= 0) {
          event.preventDefault();
          this.choose(this.filtered[this.activeIndex]);
        }
        break;
      case 'Escape':
        if (this.isOpen) {
          event.preventDefault();
          this.close();
        }
        break;
    }
  }

  choose(state: string): void {
    this.selected = state;
    this.query = state;
    this.filtered = [...this.allStates];
    this.close();
  }

  close(): void {
    this.isOpen = false;
    this.activeIndex = -1;
  }
}
