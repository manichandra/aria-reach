import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button type="button" class="btn danger" #opener (click)="open()">Delete item</button>
    @if (isOpen()) {
      <div class="backdrop" (click)="close()">
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dlg-title"
          aria-describedby="dlg-body"
          (click)="$event.stopPropagation()"
          (keydown)="onKey($event)"
        >
          <h2 id="dlg-title">Delete item?</h2>
          <p id="dlg-body">This action cannot be undone. The item will be permanently removed.</p>
          <div class="actions">
            <button type="button" class="btn" #cancelBtn (click)="close()">Cancel</button>
            <button type="button" class="btn danger" (click)="confirm()">Confirm</button>
          </div>
        </div>
      </div>
    }
    @if (message()) {
      <p class="msg" role="status">{{ message() }}</p>
    }
  `,
  styles: [`
    .btn { font: inherit; padding: 8px 16px; border-radius: 6px; border: 1px solid #888; background: #fff; cursor: pointer; }
    .btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .btn.danger { background: #b91c1c; border-color: #b91c1c; color: #fff; }
    .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .dialog { background: #fff; color: #111; border-radius: 10px; padding: 24px; width: min(420px, 90vw); box-shadow: 0 10px 40px rgba(0,0,0,.3); }
    h2 { margin: 0 0 8px; font-size: 1.25rem; }
    p { margin: 0 0 20px; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; }
    .msg { margin-top: 12px; }
  `],
})
export class ModalDialog {
  isOpen = signal(false);
  message = signal('');
  @ViewChild('opener') opener!: ElementRef<HTMLButtonElement>;
  @ViewChild('cancelBtn') cancelBtn?: ElementRef<HTMLButtonElement>;

  open() {
    this.message.set('');
    this.isOpen.set(true);
    setTimeout(() => this.cancelBtn?.nativeElement.focus());
  }
  close() {
    this.isOpen.set(false);
    setTimeout(() => this.opener.nativeElement.focus());
  }
  confirm() {
    this.message.set('Item deleted.');
    this.close();
  }
  onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      this.close();
    } else if (e.key === 'Tab') {
      const dlg = e.currentTarget as HTMLElement;
      const f = Array.from(dlg.querySelectorAll<HTMLElement>('button'));
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}
