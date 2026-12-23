import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button type="button" class="btn danger" #opener (click)="open()">Delete item</button>
    <p class="result" role="status">{{ result() }}</p>

    <dialog
      #dlg
      aria-labelledby="md-title"
      aria-describedby="md-desc"
      (click)="onBackdrop($event)"
      (close)="onClosed()"
      (keydown)="trap($event)"
    >
      <h2 id="md-title">Delete this item?</h2>
      <p id="md-desc">This action cannot be undone. The item will be permanently removed from your account.</p>
      <div class="actions">
        <button type="button" class="btn secondary" (click)="close('Deletion cancelled.')">Cancel</button>
        <button type="button" class="btn danger" (click)="close('Item deleted.')">Confirm</button>
      </div>
    </dialog>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .btn {
        font: inherit; font-weight: 600; padding: 0.6rem 1.1rem; min-height: 44px; min-width: 44px;
        border-radius: 6px; border: 2px solid transparent; cursor: pointer;
      }
      .btn.danger { background: #b91c1c; color: #fff; }
      .btn.danger:hover { background: #991b1b; }
      .btn.secondary { background: #fff; color: #1f2937; border-color: #4b5563; }
      .btn.secondary:hover { background: #f3f4f6; }
      .btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .result { min-height: 1.5rem; margin: 0.75rem 0 0; }
      dialog {
        border: 1px solid #6b7280; border-radius: 10px; padding: 1.5rem; max-width: 26rem;
        width: calc(100% - 2rem); color: #1f2937; background: #fff;
      }
      dialog::backdrop { background: rgba(0, 0, 0, 0.6); }
      h2 { margin: 0 0 0.75rem; font-size: 1.25rem; }
      p { line-height: 1.5; }
      .actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.25rem; }
    `,
  ],
})
export class ModalDialogComponent {
  @ViewChild('dlg', { static: true }) dlg!: ElementRef<HTMLDialogElement>;
  @ViewChild('opener', { static: true }) opener!: ElementRef<HTMLButtonElement>;
  result = signal('');
  private pending = '';

  open(): void {
    this.pending = 'Deletion cancelled.';
    this.result.set('');
    this.dlg.nativeElement.showModal();
  }

  close(message: string): void {
    this.pending = message;
    this.dlg.nativeElement.close();
  }

  onClosed(): void {
    this.result.set(this.pending);
    this.opener.nativeElement.focus();
  }

  onBackdrop(e: MouseEvent): void {
    if (e.target === this.dlg.nativeElement) {
      this.close('Deletion cancelled.');
    }
  }

  trap(e: KeyboardEvent): void {
    if (e.key !== 'Tab') return;
    const f = Array.from(this.dlg.nativeElement.querySelectorAll<HTMLElement>('button:not([disabled])'));
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
