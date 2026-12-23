import { Component, signal } from '@angular/core';

type FormatKey = 'bold' | 'italic' | 'underline';

@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div class="toolbar-wrapper">
      <div class="toolbar" role="toolbar" aria-label="Text formatting">
        @for (btn of buttons; track btn.key) {
          <button
            type="button"
            class="tool-btn"
            [class.pressed]="isPressed(btn.key)"
            [attr.aria-label]="btn.label"
            [attr.aria-pressed]="isPressed(btn.key)"
            [attr.title]="btn.label"
            (click)="toggle(btn.key)"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" [innerHTML]="btn.icon"></svg>
          </button>
        }
      </div>

      <div
        class="sample"
        [class.is-bold]="isPressed('bold')"
        [class.is-italic]="isPressed('italic')"
        [class.is-underline]="isPressed('underline')"
      >
        The quick brown fox jumps over the lazy dog.
      </div>
    </div>
  `,
  styles: [`
    .toolbar-wrapper { font-family: system-ui, sans-serif; max-width: 420px; }
    .toolbar {
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border: 1px solid #ccc;
      border-radius: 6px;
      background: #fafafa;
    }
    .tool-btn {
      width: 36px;
      height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid transparent;
      border-radius: 4px;
      background: none;
      color: #333;
      cursor: pointer;
    }
    .tool-btn:hover { background: #e8e8e8; }
    .tool-btn.pressed { background: #d2e3fc; border-color: #1a73e8; color: #0b57d0; }
    .tool-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .sample { margin-top: 14px; font-size: 1rem; color: #222; }
    .sample.is-bold { font-weight: 700; }
    .sample.is-italic { font-style: italic; }
    .sample.is-underline { text-decoration: underline; }
  `],
})
export class IconToolbarComponent {
  readonly buttons: { key: FormatKey; label: string; icon: string }[] = [
    {
      key: 'bold',
      label: 'Bold',
      icon: '<path d="M6 4h7a4 4 0 0 1 0 8H6zM6 12h8a4 4 0 0 1 0 8H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    },
    {
      key: 'italic',
      label: 'Italic',
      icon: '<path d="M19 4h-9M14 20H5M15 4L9 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    },
    {
      key: 'underline',
      label: 'Underline',
      icon: '<path d="M6 4v7a6 6 0 0 0 12 0V4M4 21h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    },
  ];

  readonly pressed = signal<Record<FormatKey, boolean>>({
    bold: false,
    italic: false,
    underline: false,
  });

  isPressed(key: FormatKey): boolean {
    return this.pressed()[key];
  }

  toggle(key: FormatKey): void {
    this.pressed.update((state) => ({ ...state, [key]: !state[key] }));
  }
}
