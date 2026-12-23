import { Component, ElementRef, QueryList, ViewChildren, signal } from '@angular/core';

type FormatKey = 'bold' | 'italic' | 'underline';

@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div class="toolbar" role="toolbar" aria-label="Text formatting" (keydown)="onKeydown($event)">
      @for (btn of buttons; track btn.key; let i = $index) {
        <button
          #toolbarButton
          type="button"
          class="tool-btn"
          [attr.aria-label]="btn.label"
          [attr.aria-pressed]="state()[btn.key]"
          [attr.title]="btn.label"
          [attr.tabindex]="i === 0 ? 0 : -1"
          [class.pressed]="state()[btn.key]"
          (click)="toggle(btn.key)"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" [innerHTML]="btn.icon"></svg>
        </button>
      }
    </div>
    <p class="preview" [style.font-weight]="state().bold ? '700' : '400'"
       [style.font-style]="state().italic ? 'italic' : 'normal'"
       [style.text-decoration]="state().underline ? 'underline' : 'none'">
      The quick brown fox jumps over the lazy dog.
    </p>
  `,
  styles: [`
    .toolbar { display: inline-flex; gap: 2px; padding: 4px; border: 1px solid #c4c4c4; border-radius: 6px; background: #fafafa; }
    .tool-btn {
      width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid transparent; border-radius: 4px; background: none; color: #222; cursor: pointer;
    }
    .tool-btn:hover { background: #e8eef7; }
    .tool-btn.pressed { background: #d6e4f7; border-color: #0b4ea2; color: #0b4ea2; }
    .tool-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .preview { margin-top: 0.75rem; font-family: system-ui, sans-serif; }
  `],
})
export class IconToolbarComponent {
  @ViewChildren('toolbarButton') toolbarButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly buttons: { key: FormatKey; label: string; icon: string }[] = [
    {
      key: 'bold',
      label: 'Bold',
      icon: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    },
    {
      key: 'italic',
      label: 'Italic',
      icon: '<path d="M10 5h8M6 19h8M14 5l-4 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    },
    {
      key: 'underline',
      label: 'Underline',
      icon: '<path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    },
  ];

  readonly state = signal<Record<FormatKey, boolean>>({ bold: false, italic: false, underline: false });

  toggle(key: FormatKey): void {
    this.state.update((s) => ({ ...s, [key]: !s[key] }));
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.buttons.length;
    const current = this.toolbarButtons.toArray().findIndex((b) => b.nativeElement === document.activeElement);
    let next: number | null = null;

    if (event.key === 'ArrowRight') next = (current + 1) % count;
    if (event.key === 'ArrowLeft') next = (current - 1 + count) % count;

    if (next !== null) {
      event.preventDefault();
      this.toolbarButtons.get(next)?.nativeElement.focus();
    }
  }
}
