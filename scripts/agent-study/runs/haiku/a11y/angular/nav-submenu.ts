import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';

/**
 * Top navigation with a disclosure-style submenu (WAI-ARIA APG disclosure
 * navigation pattern). The "Products" button sets aria-expanded and controls
 * a list of links. The submenu opens on click or Enter/Space, and it closes on
 * Escape (focus returns to the button), on focus leaving the item, and on a
 * click outside. It is not a role="menu", so the links keep normal Tab order.
 */
@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav aria-label="Main" class="topnav" (keydown.escape)="closeSubmenu(true)">
      <ul class="menubar">
        <li class="nav-item">
          <a href="#home" class="nav-link">Home</a>
        </li>

        <li class="nav-item has-sub" (focusout)="onItemFocusOut($event)">
          <button
            #productsBtn
            type="button"
            class="nav-link nav-btn"
            id="products-btn"
            aria-controls="products-submenu"
            [attr.aria-expanded]="isOpen"
            (click)="toggleSubmenu()"
          >
            Products
            <svg
              aria-hidden="true"
              focusable="false"
              class="chevron"
              [class.rotated]="isOpen"
              viewBox="0 0 24 24"
              width="16"
              height="16"
            >
              <path d="M7 10l5 5 5-5z" fill="currentColor" />
            </svg>
          </button>

          <ul id="products-submenu" class="submenu" [hidden]="!isOpen">
            <li><a href="#products/software" class="sub-link">Software</a></li>
            <li><a href="#products/hardware" class="sub-link">Hardware</a></li>
            <li><a href="#products/services" class="sub-link">Services</a></li>
          </ul>
        </li>

        <li class="nav-item">
          <a href="#about" class="nav-link">About</a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .topnav {
      background: #1a4480;
      color: #ffffff;
      font-family: system-ui, sans-serif;
    }
    .menubar {
      display: flex;
      align-items: stretch;
      gap: 0.25rem;
      margin: 0;
      padding: 0 1rem;
      list-style: none;
    }
    .nav-item {
      position: relative;
    }
    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.875rem 0.75rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: none;
      color: #ffffff;
      font: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .nav-link:hover {
      text-decoration: underline;
    }
    .nav-link:focus-visible,
    .sub-link:focus-visible {
      outline: 3px solid #ffffff;
      outline-offset: -2px;
    }
    .chevron {
      transition: transform 0.2s ease;
    }
    .chevron.rotated {
      transform: rotate(180deg);
    }
    .submenu {
      position: absolute;
      top: 100%;
      left: 0;
      z-index: 20;
      min-width: 12rem;
      margin: 0;
      padding: 0.25rem 0;
      list-style: none;
      background: #ffffff;
      border-radius: 0 0 4px 4px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
    .sub-link {
      display: block;
      padding: 0.625rem 1rem;
      color: #1a1a1a;
      text-decoration: none;
    }
    .sub-link:hover {
      background: #e5e5e5;
      text-decoration: underline;
    }
  `],
})
export class NavSubmenuComponent {
  @ViewChild('productsBtn') productsBtnRef!: ElementRef<HTMLButtonElement>;

  isOpen = false;

  toggleSubmenu(): void {
    this.isOpen = !this.isOpen;
  }

  closeSubmenu(returnFocus: boolean): void {
    if (!this.isOpen) {
      return;
    }
    this.isOpen = false;
    if (returnFocus) {
      this.productsBtnRef.nativeElement.focus();
    }
  }

  /** Close when focus leaves the Products item (its button or submenu links). */
  onItemFocusOut(event: FocusEvent): void {
    const item = event.currentTarget as HTMLElement;
    if (!item.contains(event.relatedTarget as Node | null)) {
      this.isOpen = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen) {
      return;
    }
    const host = this.productsBtnRef.nativeElement.closest('.has-sub');
    if (host && !host.contains(event.target as Node)) {
      this.isOpen = false;
    }
  }
}
