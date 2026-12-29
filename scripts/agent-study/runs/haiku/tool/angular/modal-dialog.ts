import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button #trigger type="button" class="btn" (click)="open()">Delete item</button>

    @if (isOpen()) {
      <div class="backdrop" (click)="close()"></div>
      <div
        #dialog
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-body"
        tabindex="-1"
        (keydown)="onKeydown($event)"
      >
        <h2 id="modal-title">Delete item?</h2>
        <p id="modal-body">This item will be permanently removed. This action cannot be undone.</p>
        <div class="actions">
          <button type="button" class="btn" (click)="close()">Cancel</button>
          <button type="button" class="btn btn-danger" (click)="confirm()">Confirm</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); }
    .dialog {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      width: min(90vw, 420px); padding: 1.5rem; border-radius: 8px;
      background: #fff; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }
    .dialog:focus { outline: none; }
    .actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1.25rem; }
    .btn {
      padding: 0.5rem 1rem; border: 1px solid #767676; border-radius: 4px;
      background: #fff; font: inherit; cursor: pointer;
    }
    .btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .btn-danger { background: #b00020; border-color: #b00020; color: #fff; }
  `],
})
export class ModalDialogComponent {
  @ViewChild('trigger') triggerRef?: ElementRef<HTMLButtonElement>;
  @ViewChild('dialog') dialogRef?: ElementRef<HTMLDivElement>;

  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
    setTimeout(() => this.dialogRef?.nativeElement.focus());
  }

  close(): void {
    this.isOpen.set(false);
    this.triggerRef?.nativeElement.focus();
  }

  confirm(): void {
    // Perform the deletion here, then close the dialog.
    this.close();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === 'Tab') {
      const buttons = Array.from(
        this.dialogRef?.nativeElement.querySelectorAll<HTMLButtonElement>('button') ?? [],
      );
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}
