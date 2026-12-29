import { Component, OnDestroy, signal } from '@angular/core';

interface ToastItem {
  id: number;
  text: string;
}

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <button type="button" class="btn" (click)="save()">Save</button>

    <div class="region" role="status" aria-live="polite" aria-atomic="false">
      @for (t of toasts(); track t.id) {
        <div class="toast">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>
          <span>{{ t.text }}</span>
          <button type="button" class="close" aria-label="Dismiss notification" (click)="dismiss(t.id)">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .btn { font: inherit; padding: 8px 18px; border-radius: 6px; border: 0; background: #1d4ed8; color: #fff; cursor: pointer; }
    .btn:focus-visible, .close:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .region { position: fixed; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 8px; z-index: 1000; }
    .toast { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: #14532d; color: #fff; border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,.25); }
    .close { display: inline-flex; border: 0; background: none; color: inherit; cursor: pointer; padding: 4px; border-radius: 4px; }
  `],
})
export class Toast implements OnDestroy {
  toasts = signal<ToastItem[]>([]);
  private nextId = 1;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  save() {
    const id = this.nextId++;
    this.toasts.update((l) => [...l, { id, text: 'Settings saved' }]);
    this.timers.set(id, setTimeout(() => this.dismiss(id), 4000));
  }
  dismiss(id: number) {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((l) => l.filter((t) => t.id !== id));
  }
  ngOnDestroy() {
    this.timers.forEach((t) => clearTimeout(t));
  }
}
