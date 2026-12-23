import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <span class="tooltip-host">
      <button
        type="button"
        class="info-btn"
        aria-label="More information about password requirements"
        aria-describedby="password-tooltip"
        (mouseenter)="show()"
        (mouseleave)="hide()"
        (focus)="show()"
        (blur)="hide()"
        (keydown.escape)="hide()"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M12 16v-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="8" r="1.25" fill="currentColor" />
        </svg>
      </button>

      @if (visible()) {
        <span id="password-tooltip" role="tooltip" class="tooltip">
          Your password must be 12 characters
        </span>
      }
    </span>
  `,
  styles: [`
    .tooltip-host { position: relative; display: inline-block; font-family: system-ui, sans-serif; }
    .info-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      border: none;
      background: none;
      color: #1a73e8;
      cursor: pointer;
      border-radius: 50%;
    }
    .info-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .tooltip {
      position: absolute;
      bottom: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%);
      width: max-content;
      max-width: 240px;
      padding: 8px 10px;
      background: #202124;
      color: #fff;
      font-size: 0.85rem;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
      z-index: 50;
    }
    .tooltip::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border: 6px solid transparent;
      border-top-color: #202124;
    }
  `],
})
export class TooltipComponent {
  readonly visible = signal(false);

  show(): void {
    this.visible.set(true);
  }

  hide(): void {
    this.visible.set(false);
  }
}
