import { Component } from '@angular/core';

/**
 * On/off switch using role="switch" on a native button, so Space and Enter
 * toggle it. The whole row is the control, and the state is conveyed by
 * aria-checked and by visible On/Off text (not colour alone).
 */
@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <button
      type="button"
      role="switch"
      class="switch-row"
      aria-labelledby="email-notif-label"
      [attr.aria-checked]="enabled"
      (click)="toggle()"
    >
      <span id="email-notif-label" class="switch-label">Email notifications</span>

      <span class="track" [class.on]="enabled" aria-hidden="true">
        <span class="knob"></span>
      </span>

      <span class="state-text" aria-hidden="true">{{ enabled ? 'On' : 'Off' }}</span>
    </button>
  `,
  styles: [`
    .switch-row {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: none;
      color: #1a1a1a;
      font: inherit;
      cursor: pointer;
    }
    .switch-row:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .switch-label {
      font-weight: 600;
    }
    .track {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
      border-radius: 12px;
      background: #595959;
      transition: background 0.2s ease;
    }
    .track.on {
      background: #1a4480;
    }
    .knob {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #ffffff;
      transition: transform 0.2s ease;
    }
    .track.on .knob {
      transform: translateX(20px);
    }
    .state-text {
      min-width: 2rem;
      text-align: left;
    }
  `],
})
export class ToggleSwitchComponent {
  enabled = false;

  toggle(): void {
    this.enabled = !this.enabled;
  }
}
