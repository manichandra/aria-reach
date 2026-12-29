import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  template: `
    <div class="row">
      <span id="ts-label" class="label" (click)="toggle()">Email notifications</span>
      <button
        type="button"
        role="switch"
        class="switch"
        aria-labelledby="ts-label"
        [attr.aria-checked]="on()"
        [class.on]="on()"
        (click)="toggle()"
      >
        <span class="thumb" aria-hidden="true">
          @if (on()) {
            <svg width="14" height="14" viewBox="0 0 14 14" focusable="false"><path d="M2 7.5l3 3 7-7" fill="none" stroke="#1e3a8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          }
        </span>
      </button>
      <span class="state" aria-hidden="true">{{ on() ? 'On' : 'Off' }}</span>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .row { display: inline-flex; align-items: center; gap: 0.75rem; }
      .label { font-weight: 600; cursor: pointer; }
      .switch {
        position: relative; flex: none; width: 56px; height: 32px; padding: 0; background: #4b5563; border: 2px solid #374151;
        border-radius: 16px; cursor: pointer; transition: background 0.15s;
      }
      .switch.on { background: #1d4ed8; border-color: #1e3a8a; }
      .switch:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
      .thumb {
        position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: #fff;
        display: flex; align-items: center; justify-content: center; transition: transform 0.15s;
      }
      .switch.on .thumb { transform: translateX(24px); }
      .state { min-width: 2rem; font-weight: 600; }
      @media (prefers-reduced-motion: reduce) { .switch, .thumb { transition: none; } }
    `,
  ],
})
export class ToggleSwitchComponent {
  on = signal(false);
  toggle(): void {
    this.on.update((v) => !v);
  }
}
