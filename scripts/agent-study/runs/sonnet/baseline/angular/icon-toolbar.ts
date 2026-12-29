import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div role="toolbar" aria-label="Text formatting" class="toolbar">
      <button type="button" class="tb" aria-label="Bold" [attr.aria-pressed]="bold()" [class.on]="bold()" (click)="bold.set(!bold())">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h6a4 4 0 010 8H7zM7 12h7a4 4 0 010 8H7z"/></svg>
      </button>
      <button type="button" class="tb" aria-label="Italic" [attr.aria-pressed]="italic()" [class.on]="italic()" (click)="italic.set(!italic())">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 4h-9M14 20H5M15 4L9 20"/></svg>
      </button>
      <button type="button" class="tb" aria-label="Underline" [attr.aria-pressed]="underline()" [class.on]="underline()" (click)="underline.set(!underline())">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v7a6 6 0 0012 0V4M4 21h16"/></svg>
      </button>
    </div>
    <p class="sample" [style.fontWeight]="bold() ? 700 : 400" [style.fontStyle]="italic() ? 'italic' : 'normal'" [style.textDecoration]="underline() ? 'underline' : 'none'">
      Sample text with formatting applied.
    </p>
  `,
  styles: [`
    .toolbar { display: inline-flex; gap: 4px; padding: 4px; border: 1px solid #ccc; border-radius: 8px; }
    .tb { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: none; color: #222; cursor: pointer; }
    .tb:hover { background: #eee; }
    .tb.on { background: #dbe6ff; color: #1d4ed8; }
    .tb:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
  `],
})
export class IconToolbar {
  bold = signal(false);
  italic = signal(false);
  underline = signal(false);
}
