import { Component, ElementRef, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="menu-wrapper">
      <button
        type="button"
        class="menu-trigger"
        aria-haspopup="menu"
        [attr.aria-expanded]="isOpen()"
        aria-controls="more-actions-menu"
        (click)="toggle()"
        (keydown.arrowdown)="openAndFocusFirst($event)"
      >
        More actions
        <span aria-hidden="true">&#9662;</span>
      </button>

      @if (isOpen()) {
        <ul
          id="more-actions-menu"
          class="menu"
          role="menu"
          aria-label="More actions"
          (keydown)="onMenuKeydown($event)"
        >
          @for (item of items; track item.label) {
            <li role="none">
              <button
                type="button"
                role="menuitem"
                class="menu-item"
                [class.danger]="item.action === 'delete'"
                tabindex="-1"
                (click)="select(item.action)"
              >
                {{ item.label }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: [`
    .menu-wrapper { position: relative; display: inline-block; }
    .menu-trigger {
      padding: 8px 14px;
      border: 1px solid #888;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      display: inline-flex;
      gap: 6px;
      align-items: center;
    }
    .menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      min-width: 160px;
      margin: 0;
      padding: 4px 0;
      list-style: none;
      background: #fff;
      border: 1px solid #ccc;
      border-radius: 6px;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
      z-index: 100;
    }
    .menu-item {
      display: block;
      width: 100%;
      padding: 8px 14px;
      text-align: left;
      background: none;
      border: none;
      cursor: pointer;
      font: inherit;
    }
    .menu-item:hover, .menu-item:focus { background: #f0f4ff; outline: none; }
    .menu-item.danger { color: #b00020; }
    .menu-trigger:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
  `],
})
export class MenuButtonComponent {
  readonly isOpen = signal(false);
  lastAction: string | null = null;

  readonly items = [
    { label: 'Edit', action: 'edit' },
    { label: 'Duplicate', action: 'duplicate' },
    { label: 'Delete', action: 'delete' },
  ];

  constructor(private host: ElementRef<HTMLElement>) {}

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  openAndFocusFirst(event: Event): void {
    event.preventDefault();
    this.isOpen.set(true);
    this.focusItem(0);
  }

  onMenuKeydown(event: KeyboardEvent): void {
    const buttons = this.menuItems();
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusItem((idx + 1) % buttons.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusItem((idx - 1 + buttons.length) % buttons.length);
    } else if (event.key === 'Escape') {
      this.isOpen.set(false);
      this.host.nativeElement.querySelector<HTMLButtonElement>('.menu-trigger')?.focus();
    }
  }

  select(action: string): void {
    this.lastAction = action;
    this.isOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  private menuItems(): HTMLButtonElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    );
  }

  private focusItem(index: number): void {
    setTimeout(() => this.menuItems()[index]?.focus());
  }
}
