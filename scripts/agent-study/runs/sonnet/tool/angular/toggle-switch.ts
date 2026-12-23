import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <div class="row">
      <span id="email-notif-label">Email notifications</span>
      <button
        type="button"
        role="switch"
        class="switch"
        aria-labelledby="email-notif-label"
        [attr.aria-checked]="on()"
        [class.on]="on()"
        (click)="on.set(!on())"
      >
        <span class="knob"></span>
      </button>
      <span class="state" aria-hidden="true">{{ on() ? 'On' : 'Off' }}</span>
    </div>
  `,
  styles: [`
    .row { display: flex; align-items: center; gap: 12px; color: #111; }
    .switch { position: relative; width: 48px; height: 28px; padding: 0; border: 2px solid #555; border-radius: 14px; background: #fff; cursor: pointer; transition: background .2s; }
    .switch.on { background: #1a56db; border-color: #1a56db; }
    .switch:focus-visible { outline: 3px solid #1a56db; outline-offset: 3px; }
    .knob { position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #555; transition: transform .2s; }
    .on .knob { transform: translateX(20px); background: #fff; }
    .state { min-width: 2em; font-weight: 600; }
  `],
})
export class ToggleSwitchComponent {
  on = signal(false);
}
