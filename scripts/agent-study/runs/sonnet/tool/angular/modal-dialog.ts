import { Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button type="button" class="btn" #opener (click)="open()">Delete item</button>

    @if (isOpen()) {
      <div class="backdrop" (click)="close()"></div>
      <div
        class="dialog"
        #dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        aria-describedby="dlg-body"
        (keydown)="onKeydown($event)"
      >
        <h2 id="dlg-title" tabindex="-1" #title>Delete item?</h2>
        <p id="dlg-body">This action cannot be undone. The item will be permanently removed.</p>
        <div class="actions">
          <button type="button" class="btn danger" (click)="confirm()">Confirm</button>
          <button type="button" class="btn" (click)="close()">Cancel</button>
        </div>
      </div>
    }
    <p class="status" role="status">{{ message() }}</p>
  `,
  styles: [`
    .btn { padding: 8px 16px; border: 1px solid #555; border-radius: 6px; background: #fff; color: #111; font: inherit; cursor: pointer; }
    .btn:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .danger { background: #b42318; border-color: #b42318; color: #fff; }
    .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.5); }
    .dialog { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #fff; color: #111; padding: 24px; border-radius: 8px; width: min(420px, 90vw); box-shadow: 0 10px 30px rgba(0,0,0,.3); }
    h2 { margin: 0 0 8px; font-size: 1.25rem; }
    h2:focus { outline: none; }
    .actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
    .status { min-height: 1.5em; }
  `],
})
export class ModalDialogComponent {
  isOpen = signal(false);
  message = signal('');
  opener = viewChild<ElementRef<HTMLButtonElement>>('opener');
  dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  title = viewChild<ElementRef<HTMLElement>>('title');

  open() {
    this.isOpen.set(true);
    setTimeout(() => this.title()?.nativeElement.focus());
  }

  close() {
    this.isOpen.set(false);
    setTimeout(() => this.opener()?.nativeElement.focus());
  }

  confirm() {
    this.message.set('Item deleted.');
    this.close();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.close();
      return;
    }
    if (event.key !== 'Tab') return;
    const root = this.dialog()?.nativeElement;
    if (!root) return;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>('button'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === this.title()?.nativeElement)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
