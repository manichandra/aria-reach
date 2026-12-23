import { Component, ElementRef, HostListener, QueryList, ViewChild, ViewChildren, inject, signal } from '@angular/core';

@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="wrap">
      <button
        #btn
        id="mb-btn"
        type="button"
        class="trigger"
        aria-haspopup="menu"
        aria-controls="mb-menu"
        [attr.aria-expanded]="isOpen()"
        (click)="toggle()"
        (keydown)="onButtonKey($event)"
      >
        More actions
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <ul id="mb-menu" class="menu" role="menu" aria-labelledby="mb-btn" [hidden]="!isOpen()" (keydown)="onMenuKey($event)">
        @for (item of items; track item) {
          <li #mi role="menuitem" tabindex="-1" (click)="activate(item)" (mouseenter)="focusIndex($index)">{{ item }}</li>
        }
      </ul>
    </div>
    <p class="msg" role="status">{{ message() }}</p>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .wrap { position: relative; display: inline-block; }
      .trigger {
        display: inline-flex; align-items: center; gap: 0.5rem; font: inherit; font-weight: 600;
        padding: 0.55rem 1rem; min-height: 44px; background: #fff; color: #1f2937;
        border: 2px solid #4b5563; border-radius: 6px; cursor: pointer;
      }
      .trigger:hover { background: #f3f4f6; }
      .trigger:focus-visible, .menu li:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .menu {
        position: absolute; top: calc(100% + 4px); left: 0; z-index: 10; min-width: 11rem; margin: 0; padding: 0.25rem;
        list-style: none; background: #fff; border: 1px solid #6b7280; border-radius: 6px;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }
      .menu[hidden] { display: none; }
      .menu li { padding: 0.65rem 0.85rem; min-height: 24px; border-radius: 4px; cursor: pointer; }
      .menu li:hover, .menu li:focus { background: #1d4ed8; color: #fff; outline-offset: -3px; }
      .msg { min-height: 1.5rem; }
    `,
  ],
})
export class MenuButtonComponent {
  private host = inject(ElementRef) as ElementRef<HTMLElement>;
  @ViewChild('btn', { static: true }) btn!: ElementRef<HTMLButtonElement>;
  @ViewChildren('mi') menuItems!: QueryList<ElementRef<HTMLElement>>;

  items = ['Edit', 'Duplicate', 'Delete'];
  isOpen = signal(false);
  message = signal('');
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | undefined;

  toggle(): void {
    if (this.isOpen()) this.close(true);
    else this.open(0);
  }

  open(index: number): void {
    this.isOpen.set(true);
    setTimeout(() => this.focusIndex(index));
  }

  close(returnFocus: boolean): void {
    this.isOpen.set(false);
    if (returnFocus) this.btn.nativeElement.focus();
  }

  focusIndex(i: number): void {
    const arr = this.menuItems.toArray();
    if (!arr.length) return;
    const idx = (i + arr.length) % arr.length;
    arr[idx].nativeElement.focus();
  }

  currentIndex(): number {
    return this.menuItems.toArray().findIndex((e) => e.nativeElement === document.activeElement);
  }

  activate(item: string): void {
    this.message.set(item + ' selected.');
    this.close(true);
  }

  onButtonKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.open(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.open(this.items.length - 1);
    }
  }

  onMenuKey(e: KeyboardEvent): void {
    const cur = this.currentIndex();
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); this.focusIndex(cur + 1); break;
      case 'ArrowUp': e.preventDefault(); this.focusIndex(cur - 1); break;
      case 'Home': e.preventDefault(); this.focusIndex(0); break;
      case 'End': e.preventDefault(); this.focusIndex(this.items.length - 1); break;
      case 'Escape': e.preventDefault(); this.close(true); break;
      case 'Tab': this.close(false); break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (cur >= 0) this.activate(this.items[cur]);
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          this.typed += e.key.toLowerCase();
          clearTimeout(this.typedTimer);
          this.typedTimer = setTimeout(() => (this.typed = ''), 600);
          const match = this.items.findIndex((it) => it.toLowerCase().startsWith(this.typed));
          if (match >= 0) this.focusIndex(match);
        }
    }
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (this.isOpen() && !this.host.nativeElement.contains(e.target as Node)) {
      this.close(false);
    }
  }
}
