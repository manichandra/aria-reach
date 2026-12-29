import { Component, ElementRef, HostListener, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav class="topnav" aria-label="Main">
      <ul class="menubar">
        <li class="item">
          <a href="/" class="link">Home</a>
        </li>

        <li class="item" #productsItem>
          <button
            #productsButton
            type="button"
            class="link trigger"
            aria-controls="products-submenu"
            [attr.aria-expanded]="isOpen()"
            (click)="toggle()"
            (keydown)="onButtonKeydown($event)"
          >
            Products
            <svg
              class="chevron"
              [class.open]="isOpen()"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          @if (isOpen()) {
            <ul id="products-submenu" class="submenu" (keydown)="onSubmenuKeydown($event)">
              <li><a href="/products/laptops" class="sublink">Laptops</a></li>
              <li><a href="/products/desktops" class="sublink">Desktops</a></li>
              <li><a href="/products/accessories" class="sublink">Accessories</a></li>
            </ul>
          }
        </li>

        <li class="item">
          <a href="/support" class="link">Support</a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .topnav { background: #1d3557; font-family: system-ui, sans-serif; }
    .menubar { display: flex; gap: 0.25rem; margin: 0; padding: 0 1rem; list-style: none; }
    .item { position: relative; }
    .link {
      display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.9rem 0.9rem;
      border: 0; background: none; color: #fff; font: inherit; text-decoration: none; cursor: pointer;
    }
    .link:hover { background: rgba(255, 255, 255, 0.1); }
    .link:focus-visible, .sublink:focus-visible { outline: 3px solid #8ab4f8; outline-offset: -3px; }
    .chevron { transition: transform 0.2s ease; }
    .chevron.open { transform: rotate(180deg); }
    .submenu {
      position: absolute; top: 100%; left: 0; z-index: 20; min-width: 200px; margin: 0; padding: 0.35rem 0;
      list-style: none; background: #fff; border-radius: 0 0 6px 6px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }
    .sublink { display: block; padding: 0.55rem 1rem; color: #1d3557; text-decoration: none; }
    .sublink:hover, .sublink:focus { background: #eef3fb; }
  `],
})
export class NavSubmenuComponent {
  @ViewChild('productsItem') itemRef?: ElementRef<HTMLLIElement>;
  @ViewChild('productsButton') buttonRef?: ElementRef<HTMLButtonElement>;

  readonly isOpen = signal(false);

  toggle(): void {
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      setTimeout(() => this.firstSublink()?.focus());
    }
  }

  onButtonKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && !this.isOpen()) {
      event.preventDefault();
      this.isOpen.set(true);
      setTimeout(() => this.firstSublink()?.focus());
    }
  }

  onSubmenuKeydown(event: KeyboardEvent): void {
    const links = this.sublinks();
    const current = links.findIndex((el) => el === document.activeElement);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        links[(current + 1) % links.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        links[(current - 1 + links.length) % links.length]?.focus();
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !this.itemRef?.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) {
      this.close();
    }
  }

  private close(): void {
    this.isOpen.set(false);
    this.buttonRef?.nativeElement.focus();
  }

  private sublinks(): HTMLAnchorElement[] {
    return Array.from(this.itemRef?.nativeElement.querySelectorAll<HTMLAnchorElement>('.sublink') ?? []);
  }

  private firstSublink(): HTMLAnchorElement | undefined {
    return this.sublinks()[0];
  }
}
