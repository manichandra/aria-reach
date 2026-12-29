import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <div class="row">
      <span
        id="terms-cb"
        class="box"
        role="checkbox"
        tabindex="0"
        aria-labelledby="terms-label"
        [attr.aria-checked]="checked()"
        [class.checked]="checked()"
        (click)="toggle()"
        (keydown)="onKey($event)"
      >
        @if (checked()) {
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </span>
      <span id="terms-label" class="label" (click)="toggle()">I agree to the terms</span>
    </div>
  `,
  styles: [`
    .row { display: inline-flex; align-items: center; gap: 8px; color: #111; }
    .box { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 2px solid #555; border-radius: 4px; background: #fff; color: #fff; cursor: pointer; }
    .box.checked { background: #1a56db; border-color: #1a56db; }
    .box:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .label { cursor: pointer; user-select: none; }
  `],
})
export class CustomCheckboxComponent {
  checked = signal(false);

  toggle() {
    this.checked.update((c) => !c);
  }

  onKey(e: KeyboardEvent) {
    if (e.key === ' ') {
      e.preventDefault();
      this.toggle();
    }
  }
}
