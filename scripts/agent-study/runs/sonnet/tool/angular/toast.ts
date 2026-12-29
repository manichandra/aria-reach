import { Component, OnDestroy, signal } from '@angular/core';

interface ToastMessage {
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
          <span>{{ t.text }}</span>
          <button type="button" class="close" aria-label="Dismiss notification" (click)="dismiss(t.id)">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .btn { padding: 8px 16px; border: 1px solid #1a56db; border-radius: 6px; background: #1a56db; color: #fff; font: inherit; cursor: pointer; }
    .btn:focus-visible, .close:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .region { position: fixed; bottom: 16px; right: 16px; display: flex; flex-direction: column; gap: 8px; }
    .toast { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: #111; color: #fff; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,.3); }
    .close { display: inline-flex; padding: 4px; border: 0; background: transparent; color: #fff; cursor: pointer; border-radius: 4px; }
  `],
})
export class ToastComponent implements OnDestroy {
  toasts = signal<ToastMessage[]>([]);
  private nextId = 1;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  save() {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, text: 'Settings saved' }]);
    this.timers.set(id, setTimeout(() => this.dismiss(id), 4000));
  }

  dismiss(id: number) {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  ngOnDestroy() {
    this.timers.forEach((t) => clearTimeout(t));
  }
}
