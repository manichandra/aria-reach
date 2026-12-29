import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <div class="wrapper">
      <div
        class="checkbox"
        role="checkbox"
        tabindex="0"
        aria-labelledby="terms-label"
        [attr.aria-checked]="checked()"
        [class.checked]="checked()"
        (click)="toggle()"
        (keydown)="onKeydown($event)"
      >
        @if (checked()) {
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </div>
      <span id="terms-label" class="label" (click)="toggle()">I agree to the terms</span>
    </div>
  `,
  styles: [`
    .wrapper { display: inline-flex; align-items: center; gap: 0.6rem; font-family: system-ui, sans-serif; user-select: none; }
    .checkbox {
      display: inline-flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; box-sizing: border-box; border: 2px solid #4a4a4a; border-radius: 4px;
      background: #fff; cursor: pointer;
    }
    .checkbox.checked { background: #0b4ea2; border-color: #0b4ea2; }
    .checkbox:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .label { cursor: pointer; }
  `],
})
export class CustomCheckboxComponent {
  readonly checked = signal(false);

  toggle(): void {
    this.checked.update((value) => !value);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      this.toggle();
    }
  }
}
