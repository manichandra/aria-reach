import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <div class="field">
      <label for="tt-pw">Password</label>
      <div class="row">
        <input id="tt-pw" type="password" autocomplete="new-password" />
        <span class="wrap" (mouseenter)="enter()" (mouseleave)="leave()" (keydown.escape)="dismiss()">
          <button
            type="button"
            class="info"
            aria-label="Password requirements"
            aria-describedby="tt-tip"
            (focus)="focusIn()"
            (blur)="focusOut()"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M12 11v6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
              <circle cx="12" cy="7.5" r="1.5" fill="currentColor" />
            </svg>
          </button>
          <span id="tt-tip" role="tooltip" class="tip" [class.visible]="visible()">Your password must be 12 characters</span>
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      label { display: block; font-weight: 600; margin-bottom: 0.35rem; }
      .row { display: flex; align-items: center; gap: 0.25rem; }
      input { font: inherit; min-height: 44px; padding: 0.5rem 0.75rem; box-sizing: border-box; border: 2px solid #4b5563; border-radius: 6px; color: #1f2937; background: #fff; }
      input:focus-visible, .info:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .wrap { position: relative; display: inline-flex; }
      .info { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; background: transparent; color: #1d4ed8; border: none; border-radius: 50%; cursor: help; }
      .tip {
        position: absolute; left: 50%; bottom: calc(100% + 2px); transform: translateX(-50%); z-index: 10;
        width: max-content; max-width: 16rem; padding: 0.5rem 0.75rem; background: #111827; color: #fff; font-size: 0.875rem;
        border-radius: 6px; visibility: hidden; opacity: 0;
      }
      .tip.visible { visibility: visible; opacity: 1; }
    `,
  ],
})
export class TooltipComponent {
  private hovered = signal(false);
  private focused = signal(false);
  private dismissed = signal(false);
  visible = computed(() => (this.hovered() || this.focused()) && !this.dismissed());

  enter(): void { this.hovered.set(true); this.dismissed.set(false); }
  leave(): void { this.hovered.set(false); if (!this.focused()) this.dismissed.set(false); }
  focusIn(): void { this.focused.set(true); this.dismissed.set(false); }
  focusOut(): void { this.focused.set(false); if (!this.hovered()) this.dismissed.set(false); }
  dismiss(): void { this.dismissed.set(true); }
}
