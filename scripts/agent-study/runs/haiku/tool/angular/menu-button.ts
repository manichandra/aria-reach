import { Component, ElementRef, HostListener, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="menu-wrapper">
      <button
        #trigger
        type="button"
        class="btn"
        aria-haspopup="menu"
        [attr.aria-expanded]="isOpen()"
        aria-controls="more-actions-menu"
        (click)="toggle()"
        (keydown.arrowdown)="openAndFocus(0); $event.preventDefault()"
      >
        More actions
      </button>

      @if (isOpen()) {
        <ul
          #menu
          id="more-actions-menu"
          class="menu"
          role="menu"
          aria-label="More actions"
          (keydown)="onMenuKeydown($event)"
        >
          @for (item of items; track item; let i = $index) {
            <li role="none">
              <button
                type="button"
                role="menuitem"
                class="menu-item"
                tabindex="-1"
                (click)="select(item)"
              >
                {{ item }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: [`
    .menu-wrapper { position: relative; display: inline-block; }
    .btn {
      padding: 0.5rem 1rem; border: 1px solid #767676; border-radius: 4px;
      background: #fff; font: inherit; cursor: pointer;
    }
    .btn:focus-visible, .menu-item:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .menu {
      position: absolute; top: calc(100% + 4px); left: 0; z-index: 10;
      min-width: 160px; margin: 0; padding: 0.25rem 0; list-style: none;
      background: #fff; border: 1px solid #c4c4c4; border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .menu-item {
      display: block; width: 100%; padding: 0.5rem 1rem; border: 0;
      background: none; text-align: left; font: inherit; cursor: pointer;
    }
    .menu-item:hover, .menu-item:focus { background: #eef3fb; }
  `],
})
export class MenuButtonComponent {
  @ViewChild('trigger') triggerRef?: ElementRef<HTMLButtonElement>;
  @ViewChild('menu') menuRef?: ElementRef<HTMLUListElement>;

  readonly items = ['Edit', 'Duplicate', 'Delete'];
  readonly isOpen = signal(false);

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.openAndFocus(0);
    }
  }

  openAndFocus(index: number): void {
    this.isOpen.set(true);
    setTimeout(() => this.focusItem(index));
  }

  select(item: string): void {
    console.log(`Selected: ${item}`);
    this.close();
  }

  onMenuKeydown(event: KeyboardEvent): void {
    const count = this.items.length;
    const current = this.menuItems().findIndex((el) => el === document.activeElement);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusItem((current + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusItem((current - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        this.focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusItem(count - 1);
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !(event.target as HTMLElement).closest('.menu-wrapper')) {
      this.isOpen.set(false);
    }
  }

  private menuItems(): HTMLElement[] {
    return Array.from(this.menuRef?.nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  }

  private focusItem(index: number): void {
    this.menuItems()[index]?.focus();
  }

  private close(): void {
    this.isOpen.set(false);
    this.triggerRef?.nativeElement.focus();
  }
}
