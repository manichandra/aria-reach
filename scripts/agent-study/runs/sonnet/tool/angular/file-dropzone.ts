import { Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <div
      class="zone"
      [class.over]="over()"
      (dragover)="onOver($event)"
      (dragleave)="over.set(false)"
      (drop)="onDrop($event)"
    >
      <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" focusable="false">
        <path d="M12 16V4M7 9l5-5 5 5M4 20h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <p>Drag and drop a file here, or</p>
      <button type="button" class="btn" (click)="input()?.nativeElement.click()">Choose a file</button>
      <input #fileInput type="file" class="hidden" tabindex="-1" aria-label="Choose a file to upload" (change)="onPick($event)" />
    </div>

    <div role="status" aria-live="polite">
      @if (file(); as f) {
        <ul class="files">
          <li>{{ f.name }} ({{ size(f.size) }})</li>
        </ul>
      } @else {
        <p>No file chosen.</p>
      }
    </div>
  `,
  styles: [`
    .zone { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 24px; border: 2px dashed #555; border-radius: 8px; color: #111; text-align: center; }
    .zone.over { background: #dbeafe; border-color: #1a56db; }
    p { margin: 0; }
    .btn { padding: 8px 16px; border: 1px solid #1a56db; border-radius: 6px; background: #1a56db; color: #fff; font: inherit; cursor: pointer; }
    .btn:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .hidden { display: none; }
    .files { margin: 8px 0 0; padding-left: 20px; }
  `],
})
export class FileDropzoneComponent {
  over = signal(false);
  file = signal<File | null>(null);
  input = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  onOver(e: DragEvent) {
    e.preventDefault();
    this.over.set(true);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.over.set(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) this.file.set(f);
  }

  onPick(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) this.file.set(f);
  }

  size(bytes: number) {
    return bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
  }
}
