import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <div class="wrap" (keydown.escape)="hide()">
      <label for="pw-field">Password</label>
      <input id="pw-field" type="password" autocomplete="new-password" aria-describedby="pw-tip" />
      <button
        type="button"
        class="info"
        aria-label="Password requirements"
        aria-describedby="pw-tip"
        (mouseenter)="show()"
        (mouseleave)="hide()"
        (focus)="show()"
        (blur)="hide()"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M12 11v6M12 7.5v.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
      <div id="pw-tip" role="tooltip" class="tip" [hidden]="!visible()">Your password must be 12 characters</div>
    </div>
  `,
  styles: [`
    .wrap { position: relative; display: inline-flex; align-items: center; gap: 8px; color: #111; }
    input { padding: 6px 8px; border: 1px solid #555; border-radius: 6px; font: inherit; }
    .info { display: inline-flex; padding: 2px; border: 0; border-radius: 50%; background: transparent; color: #1a56db; cursor: help; }
    .info:focus-visible, input:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .tip { position: absolute; top: 100%; right: 0; margin-top: 6px; padding: 6px 10px; background: #111; color: #fff; border-radius: 4px; font-size: .875rem; white-space: nowrap; z-index: 10; }
  `],
})
export class TooltipComponent {
  visible = signal(false);
  show() { this.visible.set(true); }
  hide() { this.visible.set(false); }
}
