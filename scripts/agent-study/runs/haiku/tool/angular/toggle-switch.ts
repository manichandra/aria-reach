import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <div class="row">
      <span id="email-notifications-label" class="label">Email notifications</span>
      <button
        type="button"
        role="switch"
        class="switch"
        [class.on]="enabled()"
        [attr.aria-checked]="enabled()"
        aria-labelledby="email-notifications-label"
        (click)="toggle()"
      >
        <span class="thumb"></span>
      </button>
    </div>
    <p class="status">Notifications are {{ enabled() ? 'on' : 'off' }}</p>
  `,
  styles: [`
    .row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; width: 320px; font-family: system-ui, sans-serif; }
    .label { font-weight: 600; }
    .switch {
      position: relative; width: 48px; height: 26px; padding: 0; border: 0; border-radius: 13px;
      background: #8a8a8a; cursor: pointer; transition: background 0.2s ease;
    }
    .switch.on { background: #0b6e4f; }
    .switch:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .thumb {
      position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%;
      background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3); transition: transform 0.2s ease;
    }
    .switch.on .thumb { transform: translateX(22px); }
    .status { margin-top: 0.5rem; font-size: 0.9rem; color: #444; }
  `],
})
export class ToggleSwitchComponent {
  readonly enabled = signal(false);

  toggle(): void {
    this.enabled.update((value) => !value);
  }
}
