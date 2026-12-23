import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <div
      class="zone"
      [class.over]="over()"
      role="button"
      tabindex="0"
      aria-describedby="dz-hint"
      (click)="input.click()"
      (keydown.enter)="input.click()"
      (keydown.space)="$event.preventDefault(); input.click()"
      (dragover)="onOver($event)"
      (dragleave)="over.set(false)"
      (drop)="onDrop($event)"
    >
      <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg>
      <strong>Upload a file</strong>
      <span id="dz-hint">Drag and drop a file here, or click to choose</span>
    </div>
    <input #input type="file" class="hidden" tabindex="-1" aria-label="Choose a file" (change)="onPick($event)" />

    <div role="status" aria-live="polite">
      @if (file(); as f) {
        <ul class="files">
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg>
            <span>{{ f.name }} ({{ size(f.size) }})</span>
            <button type="button" class="rm" [attr.aria-label]="'Remove ' + f.name" (click)="file.set(null); input.value = ''">Remove</button>
          </li>
        </ul>
      }
    </div>
  `,
  styles: [`
    .zone { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 32px 24px; width: 340px; max-width: 100%; box-sizing: border-box; border: 2px dashed #6b7280; border-radius: 10px; text-align: center; cursor: pointer; color: #222; }
    .zone.over { border-color: #1d4ed8; background: #eef3ff; }
    .zone:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .hidden { display: none; }
    .files { list-style: none; padding: 0; margin: 12px 0 0; }
    .files li { display: flex; align-items: center; gap: 8px; }
    .rm { font: inherit; font-size: .85rem; border: 1px solid #ccc; border-radius: 4px; background: #fff; padding: 2px 8px; cursor: pointer; }
    .rm:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `],
})
export class FileDropzone {
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  over = signal(false);
  file = signal<File | null>(null);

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
  size(n: number) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }
}
