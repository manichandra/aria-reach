import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div role="toolbar" aria-label="Text formatting" class="toolbar">
      <button type="button" aria-label="Bold" [attr.aria-pressed]="bold()" [class.on]="bold()" (click)="bold.set(!bold())">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /></svg>
      </button>
      <button type="button" aria-label="Italic" [attr.aria-pressed]="italic()" [class.on]="italic()" (click)="italic.set(!italic())">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M10 5h8M6 19h8M14 5L10 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      </button>
      <button type="button" aria-label="Underline" [attr.aria-pressed]="underline()" [class.on]="underline()" (click)="underline.set(!underline())">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M7 4v7a5 5 0 0010 0V4M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      </button>
    </div>
    <p class="sample" [style.fontWeight]="bold() ? 700 : 400" [style.fontStyle]="italic() ? 'italic' : 'normal'" [style.textDecoration]="underline() ? 'underline' : 'none'">
      Sample text
    </p>
  `,
  styles: [`
    .toolbar { display: inline-flex; gap: 4px; padding: 4px; border: 1px solid #888; border-radius: 6px; background: #fff; }
    button { display: inline-flex; padding: 6px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: #111; cursor: pointer; }
    button.on { background: #1a56db; color: #fff; }
    button:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
  `],
})
export class IconToolbarComponent {
  bold = signal(false);
  italic = signal(false);
  underline = signal(false);
}
