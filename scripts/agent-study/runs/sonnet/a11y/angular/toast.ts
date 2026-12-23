import { Component, OnDestroy, signal } from '@angular/core';

interface ToastItem { id: number; message: string; }

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <button type="button" class="btn" (click)="save()">Save</button>

    <div class="region" role="status" aria-live="polite" aria-atomic="false">
      @for (t of toasts(); track t.id) {
        <div class="toast" (mouseenter)="pause(t.id)" (mouseleave)="start(t.id)" (focusin)="pause(t.id)" (focusout)="start(t.id)">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="10" cy="10" r="9" fill="none" stroke="#fff" stroke-width="2" />
            <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="msg">{{ t.message }}</span>
          <button type="button" class="close" aria-label="Dismiss notification" (click)="dismiss(t.id)">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .btn { font: inherit; font-weight: 600; min-height: 44px; padding: 0.6rem 1.3rem; background: #1d4ed8; color: #fff; border: 2px solid transparent; border-radius: 6px; cursor: pointer; }
      .btn:hover { background: #1e40af; }
      .btn:focus-visible, .close:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .region { position: fixed; right: 1rem; bottom: 1rem; display: flex; flex-direction: column; gap: 0.5rem; z-index: 100; }
      .toast { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0.75rem 0.75rem 1rem; min-width: 14rem; background: #1f2937; color: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3); }
      .msg { flex: 1; }
      .close { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; background: transparent; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
      .close:hover { background: #374151; }
      .close:focus-visible { outline-color: #fff; }
    `,
  ],
})
export class ToastComponent implements OnDestroy {
  toasts = signal<ToastItem[]>([]);
  private nextId = 1;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  save(): void {
    const id = this.nextId++;
    this.toasts.update((t) => [...t, { id, message: 'Settings saved' }]);
    this.start(id);
  }

  start(id: number): void {
    this.pause(id);
    this.timers.set(id, setTimeout(() => this.dismiss(id), 4000));
  }

  pause(id: number): void {
    const t = this.timers.get(id);
    if (t) clearTimeout(t);
    this.timers.delete(id);
  }

  dismiss(id: number): void {
    this.pause(id);
    this.toasts.update((t) => t.filter((x) => x.id !== id));
  }

  ngOnDestroy(): void {
    this.timers.forEach((t) => clearTimeout(t));
  }
}
