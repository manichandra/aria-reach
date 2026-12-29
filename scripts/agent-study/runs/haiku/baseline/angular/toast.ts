import { Component, OnDestroy, signal } from '@angular/core';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <form class="settings-form" (ngSubmit)="save()">
      <label class="field">
        Display name
        <input type="text" name="displayName" value="Jordan Lee" />
      </label>
      <button type="button" class="save-btn" (click)="save()">Save</button>
    </form>

    <div class="toast-region" aria-live="polite" role="status">
      @if (visible()) {
        <div class="toast" role="alert">
          <span>Settings saved</span>
          <button type="button" class="dismiss" aria-label="Dismiss notification" (click)="dismiss()">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: system-ui, sans-serif; position: relative; }
    .settings-form { display: flex; flex-direction: column; gap: 12px; max-width: 320px; }
    .field { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
    .field input {
      padding: 8px 10px;
      font: inherit;
      border: 1px solid #888;
      border-radius: 4px;
    }
    .save-btn {
      align-self: flex-start;
      padding: 8px 18px;
      background: #1a73e8;
      color: #fff;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .save-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .toast-region {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 2000;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 16px;
      min-width: 220px;
      padding: 12px 16px;
      background: #202124;
      color: #fff;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
    .dismiss {
      margin-left: auto;
      background: none;
      border: none;
      color: #fff;
      font-size: 1.25rem;
      cursor: pointer;
      line-height: 1;
    }
  `],
})
export class ToastComponent implements OnDestroy {
  readonly visible = signal(false);
  private timerId: ReturnType<typeof setTimeout> | null = null;

  save(): void {
    this.clearTimer();
    this.visible.set(true);
    this.timerId = setTimeout(() => {
      this.visible.set(false);
      this.timerId = null;
    }, 4000);
  }

  dismiss(): void {
    this.clearTimer();
    this.visible.set(false);
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
