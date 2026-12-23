import { Component, ElementRef, ViewChild } from '@angular/core';

const ACCEPTED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];

/**
 * File drop zone. Drag and drop and a keyboard-operable "Choose a file" button
 * both work, so no interaction depends on dragging alone. The native file
 * input is visually hidden and removed from the tab order. The selected file
 * is listed with a remove button, and status and errors are announced through
 * live regions.
 */
@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <div
      class="dropzone"
      [class.active]="dragging"
      (dragenter)="onDragOver($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging = false"
      (drop)="onDrop($event)"
    >
      <p id="dz-instructions" class="dz-text">
        Drag and drop a file here, or
      </p>
      <button
        #chooser
        type="button"
        class="btn"
        aria-describedby="dz-instructions dz-accepted"
        (click)="fileInput.click()"
      >
        Choose a file
      </button>
      <p id="dz-accepted" class="hint">Accepted: PDF, PNG, JPG (up to one file).</p>

      <input
        #fileInput
        type="file"
        class="sr-only"
        tabindex="-1"
        aria-label="Choose file to upload"
        [accept]="accept"
        (change)="onInputChange($event)"
      />
    </div>

    @if (error) {
      <p class="error" role="alert">{{ error }}</p>
    }

    @if (file) {
      <ul class="file-list" aria-label="Selected file">
        <li class="file-item">
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">{{ formatSize(file.size) }}</span>
          <button type="button" class="btn-link" (click)="remove()">
            Remove<span class="sr-only"> {{ file.name }}</span>
          </button>
        </li>
      </ul>
    }

    <p class="sr-only" role="status" aria-live="polite">{{ status }}</p>
  `,
  styles: [`
    .dropzone {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      max-width: 30rem;
      padding: 2rem 1.5rem;
      border: 2px dashed #595959;
      border-radius: 8px;
      background: #f7f7f7;
      color: #1a1a1a;
      text-align: center;
    }
    .dropzone.active {
      border-color: #1a4480;
      background: #e8f0fb;
    }
    .dz-text {
      margin: 0;
    }
    .hint {
      margin: 0;
      font-size: 0.875rem;
    }
    .btn {
      font: inherit;
      padding: 0.5rem 1rem;
      border: 2px solid #1a4480;
      border-radius: 4px;
      background: #1a4480;
      color: #ffffff;
      cursor: pointer;
    }
    .btn:focus-visible,
    .btn-link:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .error {
      margin: 0.75rem 0 0;
      color: #b50909;
      font-weight: 600;
    }
    .file-list {
      list-style: none;
      margin: 0.75rem 0 0;
      padding: 0;
      max-width: 30rem;
    }
    .file-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0.75rem;
      border: 1px solid #757575;
      border-radius: 4px;
      color: #1a1a1a;
    }
    .file-name {
      flex: 1;
      word-break: break-all;
    }
    .file-size {
      font-size: 0.875rem;
    }
    .btn-link {
      font: inherit;
      padding: 0.25rem;
      border: none;
      background: none;
      color: #1a4480;
      text-decoration: underline;
      cursor: pointer;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `],
})
export class FileDropzoneComponent {
  @ViewChild('chooser') chooserRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  readonly accept = ACCEPTED_EXTENSIONS.join(',');
  dragging = false;
  file: File | null = null;
  error = '';
  status = '';

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging = true;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      this.acceptFile(dropped);
    }
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const chosen = input.files?.[0];
    if (chosen) {
      this.acceptFile(chosen);
    }
    input.value = '';
  }

  remove(): void {
    this.file = null;
    this.error = '';
    this.status = 'File removed.';
    this.chooserRef.nativeElement.focus();
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private acceptFile(candidate: File): void {
    const name = candidate.name.toLowerCase();
    const ok = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
    if (!ok) {
      this.file = null;
      this.error = `"${candidate.name}" is not an accepted file type.`;
      this.status = '';
      return;
    }
    this.file = candidate;
    this.error = '';
    this.status = `Selected ${candidate.name}.`;
  }
}
