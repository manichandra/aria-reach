import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  template: `
    <section aria-labelledby="fd-title">
      <h2 id="fd-title">Upload a file</h2>
      <div
        class="zone"
        [class.over]="over()"
        (dragenter)="onOver($event)"
        (dragover)="onOver($event)"
        (dragleave)="onLeave($event)"
        (drop)="onDrop($event)"
      >
        <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p id="fd-instr" class="instr">{{ over() ? 'Drop the file to upload it' : 'Drag and drop a file here, or' }}</p>
        <button type="button" class="choose" aria-describedby="fd-instr fd-limit" (click)="input.click()">Choose file</button>
        <p id="fd-limit" class="limit">Maximum size 5 MB.</p>
        <input #input type="file" hidden tabindex="-1" (change)="onPick($event)" />
      </div>

      <p class="error" role="alert">{{ error() }}</p>

      <div class="sr-only" role="status" aria-live="polite">{{ announcement() }}</div>

      <h3 class="list-title">Chosen file</h3>
      @if (files().length) {
        <ul class="files">
          @for (f of files(); track f.name) {
            <li>
              <span class="name">{{ f.name }}</span>
              <span class="size">({{ size(f.size) }})</span>
              <button type="button" class="remove" [attr.aria-label]="'Remove ' + f.name" (click)="remove()">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="none">No file chosen.</p>
      }
    </section>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; max-width: 26rem; }
      h2 { margin: 0 0 0.75rem; font-size: 1.2rem; }
      .zone { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 1.5rem 1rem; text-align: center; background: #f9fafb; border: 2px dashed #4b5563; border-radius: 10px; }
      .zone.over { background: #dbeafe; border: 4px solid #1d4ed8; padding: calc(1.5rem - 2px) calc(1rem - 2px); }
      .instr, .limit { margin: 0; }
      .limit { font-size: 0.875rem; color: #4b5563; }
      .choose { margin: 0.5rem 0; font: inherit; font-weight: 600; min-height: 44px; padding: 0.55rem 1.3rem; background: #1d4ed8; color: #fff; border: 2px solid transparent; border-radius: 6px; cursor: pointer; }
      .choose:hover { background: #1e40af; }
      .choose:focus-visible, .remove:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .error { min-height: 1.25rem; margin: 0.5rem 0 0; color: #b91c1c; font-weight: 600; }
      .list-title { margin: 0.5rem 0; font-size: 1rem; }
      .files { margin: 0; padding: 0; list-style: none; }
      .files li { display: flex; align-items: center; gap: 0.5rem; padding: 0.25rem 0.5rem 0.25rem 0.75rem; border: 1px solid #6b7280; border-radius: 6px; }
      .name { font-weight: 600; word-break: break-all; }
      .size { color: #4b5563; font-size: 0.875rem; }
      .remove { display: inline-flex; align-items: center; justify-content: center; margin-left: auto; min-width: 44px; min-height: 44px; background: transparent; color: #1f2937; border: none; border-radius: 6px; cursor: pointer; }
      .remove:hover { background: #e5e7eb; }
      .none { margin: 0; color: #4b5563; }
      .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    `,
  ],
})
export class FileDropzoneComponent {
  @ViewChild('input', { static: true }) input!: ElementRef<HTMLInputElement>;
  files = signal<File[]>([]);
  over = signal(false);
  error = signal('');
  announcement = signal('');
  private readonly max = 5 * 1024 * 1024;

  onOver(e: DragEvent): void {
    e.preventDefault();
    this.over.set(true);
  }

  onLeave(e: DragEvent): void {
    const zone = e.currentTarget as HTMLElement;
    if (!e.relatedTarget || !zone.contains(e.relatedTarget as Node)) this.over.set(false);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.over.set(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) this.accept(f);
  }

  onPick(e: Event): void {
    const el = e.target as HTMLInputElement;
    const f = el.files?.[0];
    if (f) this.accept(f);
    el.value = '';
  }

  private accept(f: File): void {
    if (f.size > this.max) {
      this.error.set(f.name + ' is larger than 5 MB. Choose a smaller file.');
      this.announcement.set('');
      return;
    }
    this.error.set('');
    this.files.set([f]);
    this.announcement.set('File chosen: ' + f.name);
  }

  remove(): void {
    const name = this.files()[0]?.name ?? 'file';
    this.files.set([]);
    this.announcement.set(name + ' removed');
  }

  size(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }
}
