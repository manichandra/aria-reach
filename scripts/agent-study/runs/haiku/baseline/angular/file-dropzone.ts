import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <div class="file-upload">
      <div
        class="dropzone"
        [class.dragover]="isDragging()"
        role="button"
        tabindex="0"
        aria-label="Upload a file. Drag and drop here, or press Enter to choose a file."
        (click)="fileInput.click()"
        (keydown.enter)="fileInput.click()"
        (keydown.space)="$event.preventDefault(); fileInput.click()"
        (dragenter)="onDragEnter($event)"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
      >
        <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p class="prompt">
          Drag and drop a file here, or <span class="link">click to choose a file</span>
        </p>
      </div>

      <input
        #fileInput
        type="file"
        class="visually-hidden"
        tabindex="-1"
        aria-hidden="true"
        (change)="onFileSelected($event)"
      />

      @if (selectedFile(); as file) {
        <ul class="file-list" aria-label="Selected file">
          <li>
            <span class="name">{{ file.name }}</span>
            <span class="size">{{ formatSize(file.size) }}</span>
            <button type="button" class="remove" aria-label="Remove file" (click)="removeFile()">&times;</button>
          </li>
        </ul>
      }
    </div>
  `,
  styles: [`
    .file-upload { max-width: 420px; font-family: system-ui, sans-serif; }
    .dropzone {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 32px 16px;
      border: 2px dashed #9aa0a6;
      border-radius: 8px;
      background: #fafafa;
      color: #444;
      text-align: center;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .dropzone:hover, .dropzone.dragover { background: #e8f0fe; border-color: #1a73e8; }
    .dropzone:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .prompt { margin: 0; }
    .link { color: #1a73e8; text-decoration: underline; }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .file-list { list-style: none; margin: 12px 0 0; padding: 0; }
    .file-list li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
    }
    .name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .size { font-size: 0.8rem; color: #666; }
    .remove {
      border: none;
      background: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #555;
    }
  `],
})
export class FileDropzoneComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  readonly selectedFile = signal<File | null>(null);
  readonly isDragging = signal(false);

  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file) {
      this.selectedFile.set(file);
    }
    input.value = '';
  }

  removeFile(): void {
    this.selectedFile.set(null);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}
