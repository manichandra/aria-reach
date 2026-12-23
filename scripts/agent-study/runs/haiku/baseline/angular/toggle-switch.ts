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
        (keydown.space)="$event.preventDefault()"
        (keyup.space)="toggle()"
      >
        <span class="thumb"></span>
      </button>
      <span class="state" aria-hidden="true">{{ enabled() ? 'On' : 'Off' }}</span>
    </div>
  `,
  styles: [`
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: system-ui, sans-serif;
    }
    .label { font-size: 1rem; color: #222; }
    .switch {
      position: relative;
      width: 48px;
      height: 26px;
      border: none;
      border-radius: 13px;
      background: #bbb;
      cursor: pointer;
      padding: 0;
      transition: background 0.2s ease;
    }
    .switch.on { background: #1a73e8; }
    .switch:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      transition: transform 0.2s ease;
    }
    .switch.on .thumb { transform: translateX(22px); }
    .state { font-size: 0.875rem; color: #555; min-width: 24px; }
  `],
})
export class ToggleSwitchComponent {
  readonly enabled = signal(false);

  toggle(): void {
    this.enabled.update((v) => !v);
  }
}
