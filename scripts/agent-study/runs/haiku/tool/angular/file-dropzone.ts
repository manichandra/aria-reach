import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <div
      class="dropzone"
      [class.dragover]="isDragging()"
      (dragenter)="onDragEnter($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 16V4m0 0l-5 5m5-5l5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <p class="prompt">Drag and drop a file here, or</p>
      <button type="button" class="choose" (click)="fileInput.click()">Choose a file</button>
      <input
        #fileInput
        type="file"
        class="visually-hidden"
        tabindex="-1"
        aria-hidden="true"
        (change)="onFileChosen($event)"
      />
    </div>

    <div class="status" aria-live="polite">
      @if (file(); as f) {
        <p class="file">Selected: <strong>{{ f.name }}</strong> ({{ formatSize(f.size) }})</p>
      } @else {
        <p class="hint">No file selected</p>
      }
    </div>
  `,
  styles: [`
    .dropzone {
      display: flex; flex-direction: column; align-items: center; gap: 0.5rem; width: 360px;
      padding: 2rem 1rem; box-sizing: border-box; border: 2px dashed #8a8a8a; border-radius: 8px;
      background: #fafafa; color: #333; text-align: center; font-family: system-ui, sans-serif;
    }
    .dropzone.dragover { border-color: #0b4ea2; background: #eef3fb; }
    .prompt { margin: 0; }
    .choose {
      padding: 0.5rem 1rem; border: 1px solid #0b4ea2; border-radius: 4px; background: #fff;
      color: #0b4ea2; font: inherit; cursor: pointer;
    }
    .choose:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .visually-hidden {
      position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
    }
    .status { margin-top: 0.75rem; font-family: system-ui, sans-serif; font-size: 0.95rem; }
    .hint { color: #555; margin: 0; }
    .file { margin: 0; }
  `],
})
export class FileDropzoneComponent {
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  readonly file = signal<File | null>(null);
  readonly isDragging = signal(false);
  private dragDepth = 0;

  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth++;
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
    this.dragDepth--;
    if (this.dragDepth <= 0) {
      this.dragDepth = 0;
      this.isDragging.set(false);
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.isDragging.set(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      this.file.set(dropped);
    }
  }

  onFileChosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const chosen = input.files?.[0];
    if (chosen) {
      this.file.set(chosen);
    }
    input.value = '';
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
