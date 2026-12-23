import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <div class="row">
      <button
        type="button"
        role="switch"
        id="email-switch"
        class="switch"
        [class.on]="on()"
        [attr.aria-checked]="on()"
        aria-labelledby="email-switch-label"
        (click)="on.set(!on())"
      >
        <span class="thumb"></span>
      </button>
      <label id="email-switch-label" for="email-switch">Email notifications</label>
      <span class="state" aria-hidden="true">{{ on() ? 'On' : 'Off' }}</span>
    </div>
  `,
  styles: [`
    .row { display: inline-flex; align-items: center; gap: 10px; }
    .switch { position: relative; width: 44px; height: 24px; border: 0; padding: 0; border-radius: 12px; background: #767676; cursor: pointer; transition: background .2s; }
    .switch.on { background: #1d4ed8; }
    .switch:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .thumb { position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform .2s; }
    .switch.on .thumb { transform: translateX(20px); }
    label { cursor: pointer; }
    .state { color: #555; min-width: 24px; }
  `],
})
export class ToggleSwitch {
  on = signal(false);
}
