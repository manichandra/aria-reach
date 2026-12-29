import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-info-tooltip',
  standalone: true,
  template: `
    <span class="wrapper">
      <button
        type="button"
        class="info-btn"
        aria-label="Password requirements"
        aria-describedby="password-tooltip"
        (mouseenter)="show()"
        (mouseleave)="hide()"
        (focus)="show()"
        (blur)="hide()"
        (keydown.escape)="hide()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M12 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
        </svg>
      </button>

      <span
        id="password-tooltip"
        class="tooltip"
        role="tooltip"
        [class.visible]="visible()"
        [attr.aria-hidden]="!visible()"
      >
        Your password must be 12 characters
      </span>
    </span>
  `,
  styles: [`
    .wrapper { position: relative; display: inline-block; font-family: system-ui, sans-serif; }
    .info-btn {
      display: inline-flex; padding: 4px; border: 0; border-radius: 50%; background: none;
      color: #0b4ea2; cursor: pointer;
    }
    .info-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .tooltip {
      position: absolute; bottom: calc(100% + 8px); left: 50%; z-index: 20;
      width: max-content; max-width: 240px; padding: 0.4rem 0.6rem; border-radius: 4px;
      background: #1d1d1f; color: #fff; font-size: 0.85rem; line-height: 1.3;
      transform: translateX(-50%); opacity: 0; pointer-events: none; transition: opacity 0.15s ease;
    }
    .tooltip.visible { opacity: 1; }
  `],
})
export class InfoTooltipComponent {
  readonly visible = signal(false);

  show(): void {
    this.visible.set(true);
  }

  hide(): void {
    this.visible.set(false);
  }
}
