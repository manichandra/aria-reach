import { Component, ElementRef, ViewChild } from '@angular/core';

/**
 * Modal dialog built on the native <dialog> element (showModal), which gives
 * a modal focus scope, inert background, and Escape-to-close. Focus starts on
 * Cancel (the least destructive action) and returns to the opener on close.
 */
@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button type="button" class="btn btn-danger" #opener (click)="openDialog()">
      Delete item
    </button>

    <dialog
      #dialog
      class="modal"
      aria-labelledby="modal-title"
      aria-describedby="modal-desc"
      (close)="onClosed()"
    >
      <div class="modal-body">
        <h2 id="modal-title">Delete this item?</h2>
        <p id="modal-desc">
          The item will be permanently removed. This action cannot be undone.
        </p>
        <div class="modal-actions">
          <button type="button" class="btn" #cancelBtn (click)="closeDialog()">Cancel</button>
          <button type="button" class="btn btn-danger" (click)="confirm()">Confirm</button>
        </div>
      </div>
    </dialog>

    <p class="status" role="status" aria-live="polite">{{ message }}</p>
  `,
  styles: [`
    .btn {
      font: inherit;
      padding: 0.5rem 1rem;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    .btn-danger {
      background: #b50909;
      border-color: #b50909;
      color: #ffffff;
    }
    .btn:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .modal {
      border: none;
      border-radius: 8px;
      padding: 0;
      max-width: 28rem;
      width: calc(100% - 2rem);
      color: #1a1a1a;
    }
    .modal::backdrop {
      background: rgba(0, 0, 0, 0.6);
    }
    .modal-body {
      padding: 1.5rem;
    }
    .modal-body h2 {
      margin-top: 0;
      font-size: 1.25rem;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
    .status {
      margin-top: 1rem;
    }
  `],
})
export class ModalDialogComponent {
  @ViewChild('dialog') dialogRef!: ElementRef<HTMLDialogElement>;
  @ViewChild('opener') openerRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('cancelBtn') cancelRef!: ElementRef<HTMLButtonElement>;

  message = '';

  openDialog(): void {
    this.message = '';
    this.dialogRef.nativeElement.showModal();
    this.cancelRef.nativeElement.focus();
  }

  closeDialog(): void {
    this.dialogRef.nativeElement.close();
  }

  confirm(): void {
    this.message = 'Item deleted.';
    this.dialogRef.nativeElement.close();
  }

  /** Escape closes the dialog natively; focus returns to the opener. */
  onClosed(): void {
    this.openerRef.nativeElement.focus();
  }
}
