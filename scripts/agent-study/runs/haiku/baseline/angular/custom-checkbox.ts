import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <div class="row">
      <button
        type="button"
        role="checkbox"
        class="box"
        [class.checked]="checked()"
        [attr.aria-checked]="checked()"
        aria-labelledby="terms-label"
        (click)="toggle()"
        (keydown.space)="$event.preventDefault()"
        (keyup.space)="toggle()"
      >
        @if (checked()) {
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M5 12l5 5L20 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </button>
      <span id="terms-label" class="label" (click)="toggle()">I agree to the terms</span>
    </div>
    <p class="status" aria-live="polite">{{ checked() ? 'Terms accepted' : 'Terms not accepted' }}</p>
  `,
  styles: [`
    .row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: system-ui, sans-serif;
    }
    .box {
      width: 22px;
      height: 22px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #555;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      flex-shrink: 0;
    }
    .box.checked { background: #1a73e8; border-color: #1a73e8; }
    .box:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .label { cursor: pointer; color: #222; user-select: none; }
    .status { margin: 8px 0 0 32px; font-size: 0.8rem; color: #666; }
  `],
})
export class CustomCheckboxComponent {
  readonly checked = signal(false);

  toggle(): void {
    this.checked.update((v) => !v);
  }
}
