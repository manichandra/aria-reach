import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

const TOAST_DURATION_MS = 4000;

/**
 * Toast notification. The region is always in the DOM with role="status" and
 * aria-live="polite", so the message is announced without moving focus. The
 * toast auto-dismisses after 4 seconds, pauses while hovered or focused
 * (WCAG 2.2.1), and has a dismiss button.
 */
@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <button type="button" class="btn-primary" #saveBtn (click)="save()">Save</button>

    <div class="toast-region" role="status" aria-live="polite" aria-atomic="true">
      @if (visible) {
        <div
          class="toast"
          (mouseenter)="pause()"
          (mouseleave)="resume()"
          (focusin)="pause()"
          (focusout)="resume()"
        >
          <span class="toast-message">Settings saved</span>
          <button
            type="button"
            class="toast-close"
            aria-label="Dismiss notification"
            (click)="dismiss(true)"
          >
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .btn-primary {
      font: inherit;
      padding: 0.5rem 1.25rem;
      border: 2px solid #1a4480;
      border-radius: 4px;
      background: #1a4480;
      color: #ffffff;
      cursor: pointer;
    }
    .btn-primary:focus-visible,
    .toast-close:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .toast-region {
      position: fixed;
      right: 1rem;
      bottom: 1rem;
      z-index: 1000;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 1rem;
      min-width: 16rem;
      padding: 0.75rem 1rem;
      border-radius: 6px;
      background: #1b1b1b;
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    }
    .toast-message {
      flex: 1;
    }
    .toast-close {
      display: inline-flex;
      padding: 0.25rem;
      border: none;
      border-radius: 4px;
      background: none;
      color: #ffffff;
      cursor: pointer;
    }
  `],
})
export class ToastComponent implements OnDestroy {
  @ViewChild('saveBtn') saveBtnRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('toastRegion') regionRef?: ElementRef<HTMLElement>;

  visible = false;

  private timer?: ReturnType<typeof setTimeout>;
  private remainingMs = TOAST_DURATION_MS;
  private startedAt = 0;

  save(): void {
    this.visible = true;
    this.remainingMs = TOAST_DURATION_MS;
    this.startTimer();
  }

  /** Dismiss the toast. Focus moves to Save when the user dismissed it or focus was inside. */
  dismiss(byUser = false): void {
    const focusWasInside = !!document.activeElement?.closest?.('.toast');
    this.clearTimer();
    this.visible = false;
    if (byUser || focusWasInside) {
      this.saveBtnRef.nativeElement.focus();
    }
  }

  pause(): void {
    if (!this.visible || !this.timer) {
      return;
    }
    this.clearTimer();
    this.remainingMs -= Date.now() - this.startedAt;
  }

  resume(): void {
    if (!this.visible || this.timer) {
      return;
    }
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private startTimer(): void {
    this.clearTimer();
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.dismiss(false), Math.max(this.remainingMs, 0));
  }

  private clearTimer(): void {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}
