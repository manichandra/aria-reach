import { Component, ElementRef, QueryList, ViewChildren, signal } from '@angular/core';

@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div role="toolbar" aria-label="Text formatting" aria-controls="it-sample" (keydown)="onKey($event)">
      <button #tb type="button" class="tool" aria-label="Bold" title="Bold" [attr.aria-pressed]="bold()" [attr.tabindex]="focusIdx() === 0 ? 0 : -1" (click)="toggle(0)" (focus)="focusIdx.set(0)">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4h6a4 4 0 010 8H7zM7 12h7a4 4 0 010 8H7z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" /></svg>
      </button>
      <button #tb type="button" class="tool" aria-label="Italic" title="Italic" [attr.aria-pressed]="italic()" [attr.tabindex]="focusIdx() === 1 ? 0 : -1" (click)="toggle(1)" (focus)="focusIdx.set(1)">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 4h8M6 20h8M15 4L9 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" /></svg>
      </button>
      <button #tb type="button" class="tool" aria-label="Underline" title="Underline" [attr.aria-pressed]="underline()" [attr.tabindex]="focusIdx() === 2 ? 0 : -1" (click)="toggle(2)" (focus)="focusIdx.set(2)">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4v7a6 6 0 0012 0V4M5 21h14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" /></svg>
      </button>
    </div>
    <p
      id="it-sample"
      class="sample"
      [style.font-weight]="bold() ? '700' : '400'"
      [style.font-style]="italic() ? 'italic' : 'normal'"
      [style.text-decoration]="underline() ? 'underline' : 'none'"
    >Sample text that reflects the selected formatting.</p>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      [role='toolbar'] { display: inline-flex; gap: 0.25rem; padding: 0.25rem; background: #f3f4f6; border: 1px solid #6b7280; border-radius: 8px; }
      .tool { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; background: #fff; color: #1f2937; border: 2px solid transparent; border-radius: 6px; cursor: pointer; }
      .tool:hover { background: #e5e7eb; }
      .tool[aria-pressed='true'] { background: #1e3a8a; color: #fff; border-color: #1e3a8a; box-shadow: inset 0 -4px 0 #93c5fd; }
      .tool:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .sample { margin: 1rem 0 0; font-size: 1.1rem; }
    `,
  ],
})
export class IconToolbarComponent {
  @ViewChildren('tb') buttons!: QueryList<ElementRef<HTMLButtonElement>>;
  bold = signal(false);
  italic = signal(false);
  underline = signal(false);
  focusIdx = signal(0);

  toggle(i: number): void {
    const s = [this.bold, this.italic, this.underline][i];
    s.update((v) => !v);
  }

  onKey(e: KeyboardEvent): void {
    const n = 3;
    const cur = this.focusIdx();
    let next = -1;
    if (e.key === 'ArrowRight') next = (cur + 1) % n;
    else if (e.key === 'ArrowLeft') next = (cur - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      this.focusIdx.set(next);
      this.buttons.toArray()[next].nativeElement.focus();
    }
  }
}
