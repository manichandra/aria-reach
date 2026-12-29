import { Component, Injectable, OnDestroy, inject, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<ToastMessage[]>([]);
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(text: string, durationMs = 4000): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, text }]);
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), durationMs),
    );
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}

@Component({
  selector: 'app-toast-demo',
  standalone: true,
  template: `
    <button type="button" class="save" (click)="save()">Save</button>

    <div class="toast-region" role="status" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast">
          <span>{{ toast.text }}</span>
          <button type="button" class="close" aria-label="Dismiss notification" (click)="toastService.dismiss(toast.id)">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .save {
      padding: 0.55rem 1.2rem; border: 0; border-radius: 4px; background: #0b4ea2; color: #fff;
      font: inherit; cursor: pointer;
    }
    .save:focus-visible, .close:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .toast-region {
      position: fixed; right: 1rem; bottom: 1rem; z-index: 100;
      display: flex; flex-direction: column; gap: 0.5rem;
    }
    .toast {
      display: flex; align-items: center; gap: 0.75rem; min-width: 220px; padding: 0.75rem 1rem;
      border-radius: 6px; background: #1d1d1f; color: #fff; font-family: system-ui, sans-serif;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
    .toast span { flex: 1; }
    .close { border: 0; background: none; color: #fff; cursor: pointer; padding: 2px; }
  `],
})
export class ToastDemoComponent implements OnDestroy {
  readonly toastService = inject(ToastService);

  save(): void {
    this.toastService.show('Settings saved', 4000);
  }

  ngOnDestroy(): void {
    this.toastService.toasts().forEach((t) => this.toastService.dismiss(t.id));
  }
}
