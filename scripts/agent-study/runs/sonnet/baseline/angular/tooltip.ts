import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <div class="wrap" (mouseenter)="show.set(true)" (mouseleave)="show.set(false)">
      <button
        type="button"
        class="info"
        aria-label="Password requirements"
        aria-describedby="pw-tip"
        (focus)="show.set(true)"
        (blur)="show.set(false)"
        (keydown.escape)="show.set(false)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/></svg>
      </button>
      <div id="pw-tip" role="tooltip" class="tip" [class.visible]="show()">Your password must be 12 characters</div>
    </div>
  `,
  styles: [`
    .wrap { position: relative; display: inline-block; padding-top: 40px; }
    .info { display: inline-flex; border: 0; padding: 2px; border-radius: 50%; background: none; color: #1d4ed8; cursor: help; }
    .info:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .tip { position: absolute; bottom: calc(100% - 36px); left: 50%; transform: translateX(-50%); white-space: nowrap; padding: 6px 10px; border-radius: 6px; background: #111; color: #fff; font-size: .875rem; visibility: hidden; opacity: 0; transition: opacity .15s; pointer-events: none; }
    .tip.visible { visibility: visible; opacity: 1; }
  `],
})
export class Tooltip {
  show = signal(false);
}
