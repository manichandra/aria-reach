import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <button type="button" class="open-btn" (click)="open()">Delete item</button>

    @if (isOpen()) {
      <div class="backdrop" (click)="cancel()">
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          aria-describedby="modal-body"
          (click)="$event.stopPropagation()"
          (keydown.escape)="cancel()"
        >
          <h2 id="modal-title">Delete item?</h2>
          <p id="modal-body">
            This action cannot be undone. The item will be permanently removed.
          </p>
          <div class="actions">
            <button type="button" class="btn" #cancelBtn (click)="cancel()">Cancel</button>
            <button type="button" class="btn danger" (click)="confirm()">Confirm</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .open-btn {
      padding: 8px 16px;
      background: #b00020;
      color: #fff;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: #fff;
      border-radius: 8px;
      padding: 24px;
      width: min(440px, 90vw);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    }
    h2 { margin: 0 0 12px; font-size: 1.25rem; }
    p { margin: 0 0 20px; color: #333; line-height: 1.5; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; }
    .btn {
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px solid #888;
      background: #fff;
      cursor: pointer;
    }
    .btn.danger { background: #b00020; border-color: #b00020; color: #fff; }
    .btn:focus-visible, .open-btn:focus-visible {
      outline: 3px solid #1a73e8;
      outline-offset: 2px;
    }
  `],
})
export class ModalDialogComponent {
  @ViewChild('cancelBtn') cancelBtn?: ElementRef<HTMLButtonElement>;

  readonly isOpen = signal(false);
  deleted = false;

  open(): void {
    this.isOpen.set(true);
    setTimeout(() => this.cancelBtn?.nativeElement.focus());
  }

  cancel(): void {
    this.isOpen.set(false);
  }

  confirm(): void {
    this.deleted = true;
    this.isOpen.set(false);
  }
}
