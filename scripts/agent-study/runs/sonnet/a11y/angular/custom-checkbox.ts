import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <div class="wrap">
      <div
        class="box"
        role="checkbox"
        tabindex="0"
        aria-labelledby="cc-label"
        [attr.aria-checked]="checked()"
        [class.checked]="checked()"
        (click)="toggle()"
        (keydown)="onKey($event)"
      >
        @if (checked()) {
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8.5l3.5 3.5L13 4.5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </div>
      <span id="cc-label" class="label" (click)="toggle()">I agree to the terms</span>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .wrap { display: inline-flex; align-items: center; gap: 0.6rem; min-height: 44px; }
      .box {
        flex: none; width: 24px; height: 24px; box-sizing: border-box; display: flex; align-items: center; justify-content: center;
        background: #fff; border: 2px solid #4b5563; border-radius: 4px; cursor: pointer;
      }
      .box.checked { background: #1d4ed8; border-color: #1e3a8a; }
      .box:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
      .label { cursor: pointer; user-select: none; }
    `,
  ],
})
export class CustomCheckboxComponent {
  checked = signal(false);

  toggle(): void {
    this.checked.update((v) => !v);
  }

  onKey(e: KeyboardEvent): void {
    if (e.key === ' ') {
      e.preventDefault();
      this.toggle();
    }
  }
}
