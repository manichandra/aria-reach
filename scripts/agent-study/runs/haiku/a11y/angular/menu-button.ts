import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';

/**
 * Menu button following the WAI-ARIA APG menu button pattern.
 * Enter/Space/ArrowDown open with focus on the first item, ArrowUp opens on
 * the last. Arrow keys, Home and End move focus; Escape and Tab close;
 * Escape returns focus to the trigger.
 */
@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="menu-wrapper" (focusout)="onFocusOut($event)">
      <button
        #trigger
        type="button"
        id="more-actions-button"
        class="btn"
        aria-haspopup="menu"
        aria-controls="more-actions-menu"
        [attr.aria-expanded]="open"
        (click)="toggle()"
        (keydown)="onTriggerKey($event)"
      >
        More actions
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16">
          <path d="M7 10l5 5 5-5z" fill="currentColor" />
        </svg>
      </button>

      <ul
        id="more-actions-menu"
        class="menu"
        role="menu"
        aria-labelledby="more-actions-button"
        [hidden]="!open"
        (keydown)="onMenuKey($event)"
      >
        @for (item of items; track item.label) {
          <li role="none">
            <button
              #menuItem
              type="button"
              role="menuitem"
              tabindex="-1"
              class="menu-item"
              [class.danger]="item.danger"
              (click)="select(item.label)"
            >
              {{ item.label }}
            </button>
          </li>
        }
      </ul>
    </div>

    <p class="status" role="status" aria-live="polite">{{ lastAction }}</p>
  `,
  styles: [`
    .menu-wrapper {
      position: relative;
      display: inline-block;
    }
    .btn {
      font: inherit;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.5rem 0.875rem;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    .btn:focus-visible,
    .menu-item:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 10;
      min-width: 12rem;
      margin: 0;
      padding: 0.25rem 0;
      list-style: none;
      background: #ffffff;
      border: 1px solid #757575;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    .menu-item {
      width: 100%;
      text-align: left;
      font: inherit;
      padding: 0.5rem 1rem;
      border: none;
      background: none;
      color: #1a1a1a;
      cursor: pointer;
    }
    .menu-item:hover,
    .menu-item:focus {
      background: #e5e5e5;
    }
    .menu-item.danger {
      color: #b50909;
    }
    .status {
      margin-top: 1rem;
    }
  `],
})
export class MenuButtonComponent {
  @ViewChild('trigger') triggerRef!: ElementRef<HTMLButtonElement>;
  @ViewChildren('menuItem') menuItems!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly items: { label: string; danger?: boolean }[] = [
    { label: 'Edit' },
    { label: 'Duplicate' },
    { label: 'Delete', danger: true },
  ];

  open = false;
  lastAction = '';

  constructor(private cdr: ChangeDetectorRef) {}

  toggle(): void {
    if (this.open) {
      this.closeMenu(true);
    } else {
      this.openMenu('first');
    }
  }

  onTriggerKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.openMenu('first');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.openMenu('last');
    }
  }

  onMenuKey(event: KeyboardEvent): void {
    const count = this.items.length;
    const current = this.menuItems
      .toArray()
      .findIndex((ref) => ref.nativeElement === event.target);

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
        this.closeMenu(true);
        break;
      case 'Tab':
        this.closeMenu(false);
        break;
    }
  }

  select(label: string): void {
    this.lastAction = `${label} selected.`;
    this.closeMenu(true);
  }

  /** Close when focus leaves the menu button and menu entirely. */
  onFocusOut(event: FocusEvent): void {
    const wrapper = event.currentTarget as HTMLElement;
    if (this.open && !wrapper.contains(event.relatedTarget as Node | null)) {
      this.closeMenu(false);
    }
  }

  private openMenu(which: 'first' | 'last'): void {
    this.open = true;
    this.cdr.detectChanges(); // make the menu visible before focusing it
    this.focusItem(which === 'first' ? 0 : this.items.length - 1);
  }

  private closeMenu(returnFocus: boolean): void {
    this.open = false;
    this.cdr.detectChanges();
    if (returnFocus) {
      this.triggerRef.nativeElement.focus();
    }
  }

  private focusItem(index: number): void {
    this.menuItems.get(index)?.nativeElement.focus();
  }
}
