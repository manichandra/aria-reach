import { Component } from '@angular/core';

/**
 * Custom checkbox built from a native button with role="checkbox". Space and
 * Enter toggle it, aria-checked carries the state, and the visible label is
 * the accessible name. The icon is decorative and hidden from assistive tech.
 */
@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <button
      type="button"
      role="checkbox"
      class="custom-checkbox"
      aria-labelledby="terms-label"
      [attr.aria-checked]="checked"
      (click)="toggle()"
    >
      <span class="box" [class.checked]="checked" aria-hidden="true">
        @if (checked) {
          <svg focusable="false" viewBox="0 0 24 24" width="16" height="16">
            <path
              d="M5 12l4 4 10-10"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        }
      </span>
      <span id="terms-label" class="label">I agree to the terms</span>
    </button>

    <p class="status" role="status" aria-live="polite">
      {{ checked ? 'Terms accepted.' : 'Terms not accepted.' }}
    </p>
  `,
  styles: [`
    .custom-checkbox {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.375rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: none;
      color: #1a1a1a;
      font: inherit;
      cursor: pointer;
    }
    .custom-checkbox:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      flex-shrink: 0;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
      background: #ffffff;
      color: #ffffff;
    }
    .box.checked {
      background: #1a4480;
      border-color: #1a4480;
    }
    .label {
      text-align: left;
    }
    .status {
      font-size: 0.875rem;
      margin: 0.5rem 0 0;
    }
  `],
})
export class CustomCheckboxComponent {
  checked = false;

  toggle(): void {
    this.checked = !this.checked;
  }
}
