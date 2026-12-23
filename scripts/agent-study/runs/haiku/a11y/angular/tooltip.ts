import { Component } from '@angular/core';

/**
 * Info icon with a tooltip. The tooltip opens on hover and on keyboard focus,
 * and Escape dismisses it (WCAG 1.4.13). It stays open while the pointer is
 * over it, and remains open until the user leaves or presses Escape. The
 * button is linked to the tooltip with aria-describedby, and its visible
 * text is always in the DOM.
 */
@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <span
      class="tip-wrap"
      (mouseenter)="onHoverIn()"
      (mouseleave)="onHoverOut()"
      (keydown.escape)="onEscape()"
    >
      <button
        type="button"
        class="info-btn"
        aria-label="Password requirements"
        aria-describedby="password-tip"
        (focus)="onFocusIn()"
        (blur)="onFocusOut()"
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="M12 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
        </svg>
      </button>

      <span
        id="password-tip"
        role="tooltip"
        class="tip"
        [class.visible]="isOpen"
      >
        Your password must be 12 characters
      </span>
    </span>
  `,
  styles: [`
    .tip-wrap {
      position: relative;
      display: inline-block;
      color: #1a1a1a;
    }
    .info-btn {
      display: inline-flex;
      padding: 0.25rem;
      border: 2px solid transparent;
      border-radius: 50%;
      background: none;
      color: #1a4480;
      cursor: pointer;
    }
    .info-btn:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .tip {
      position: absolute;
      left: 50%;
      bottom: calc(100% + 8px);
      transform: translateX(-50%);
      width: max-content;
      max-width: 16rem;
      padding: 0.5rem 0.75rem;
      border-radius: 4px;
      background: #1b1b1b;
      color: #ffffff;
      font-size: 0.875rem;
      line-height: 1.4;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      opacity: 0;
      visibility: hidden;
      pointer-events: auto;
      transition: opacity 0.15s ease;
    }
    .tip.visible {
      opacity: 1;
      visibility: visible;
    }
  `],
})
export class TooltipComponent {
  private hovered = false;
  private focused = false;
  private dismissed = false;

  get isOpen(): boolean {
    return (this.hovered || this.focused) && !this.dismissed;
  }

  onHoverIn(): void {
    this.hovered = true;
    this.dismissed = false;
  }

  onHoverOut(): void {
    this.hovered = false;
  }

  onFocusIn(): void {
    this.focused = true;
    this.dismissed = false;
  }

  onFocusOut(): void {
    this.focused = false;
  }

  onEscape(): void {
    this.dismissed = true;
  }
}
