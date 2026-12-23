import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  template: `
    <div class="row">
      <div
        role="checkbox"
        id="terms-box"
        class="box"
        tabindex="0"
        [class.checked]="checked()"
        [attr.aria-checked]="checked()"
        aria-labelledby="terms-label"
        (click)="toggle()"
        (keydown.space)="$event.preventDefault(); toggle()"
      >
        @if (checked()) {
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>
        }
      </div>
      <span id="terms-label" class="label" (click)="toggle()">I agree to the terms</span>
    </div>
  `,
  styles: [`
    .row { display: inline-flex; align-items: center; gap: 10px; }
    .box { width: 22px; height: 22px; box-sizing: border-box; border: 2px solid #555; border-radius: 4px; background: #fff; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
    .box.checked { background: #1d4ed8; border-color: #1d4ed8; }
    .box:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .label { cursor: pointer; user-select: none; }
  `],
})
export class CustomCheckbox {
  checked = signal(false);
  toggle() {
    this.checked.set(!this.checked());
  }
}
