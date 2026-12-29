import { Component } from '@angular/core';

/**
 * Text formatting toolbar following the WAI-ARIA APG toolbar pattern. It is a
 * single tab stop (roving tabindex), with ArrowLeft/ArrowRight, Home and End
 * moving between buttons. Bold, Italic and Underline are toggle buttons
 * exposing aria-pressed. The icons are decorative and every button has a
 * text name.
 */
@Component({
  selector: 'app-icon-toolbar',
  standalone: true,
  template: `
    <div
      role="toolbar"
      aria-label="Text formatting"
      aria-orientation="horizontal"
      class="toolbar"
      (keydown)="onKeydown($event)"
    >
      <button
        type="button"
        class="tb-btn"
        aria-label="Bold"
        [attr.aria-pressed]="pressed.bold"
        [attr.tabindex]="focusIndex === 0 ? 0 : -1"
        (focus)="focusIndex = 0"
        (click)="toggle('bold')"
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
          <path d="M6 4h7a4 4 0 0 1 0 8H6zM6 12h8a4 4 0 0 1 0 8H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        </svg>
      </button>

      <button
        type="button"
        class="tb-btn"
        aria-label="Italic"
        [attr.aria-pressed]="pressed.italic"
        [attr.tabindex]="focusIndex === 1 ? 0 : -1"
        (focus)="focusIndex = 1"
        (click)="toggle('italic')"
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
          <path d="M10 4h8M6 20h8M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>

      <button
        type="button"
        class="tb-btn"
        aria-label="Underline"
        [attr.aria-pressed]="pressed.underline"
        [attr.tabindex]="focusIndex === 2 ? 0 : -1"
        (focus)="focusIndex = 2"
        (click)="toggle('underline')"
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
          <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
    </div>

    <p class="sr-only" role="status" aria-live="polite">{{ status }}</p>
  `,
  styles: [`
    .toolbar {
      display: inline-flex;
      gap: 0.25rem;
      padding: 0.25rem;
      border: 1px solid #757575;
      border-radius: 4px;
      background: #ffffff;
    }
    .tb-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    .tb-btn:hover {
      background: #e5e5e5;
    }
    .tb-btn[aria-pressed='true'] {
      background: #1a4480;
      color: #ffffff;
    }
    .tb-btn:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `],
})
export class IconToolbarComponent {
  pressed: { bold: boolean; italic: boolean; underline: boolean } = {
    bold: false,
    italic: false,
    underline: false,
  };

  focusIndex = 0;
  status = '';

  toggle(which: 'bold' | 'italic' | 'underline'): void {
    this.pressed[which] = !this.pressed[which];
    const label = which.charAt(0).toUpperCase() + which.slice(1);
    this.status = `${label} ${this.pressed[which] ? 'on' : 'off'}`;
  }

  onKeydown(event: KeyboardEvent): void {
    const count = 3;
    let next: number;

    switch (event.key) {
      case 'ArrowRight':
        next = (this.focusIndex + 1) % count;
        break;
      case 'ArrowLeft':
        next = (this.focusIndex - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.focusIndex = next;
    const buttons = (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button');
    buttons[next].focus();
  }
}
