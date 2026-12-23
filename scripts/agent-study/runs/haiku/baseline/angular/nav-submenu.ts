import { Component, ElementRef, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav class="topnav" aria-label="Main">
      <ul class="menu-bar">
        <li class="brand">Acme</li>
        <li class="item">
          <a href="#home">Home</a>
        </li>
        <li class="item dropdown" (mouseleave)="close()">
          <button
            type="button"
            class="dropdown-trigger"
            aria-haspopup="true"
            [attr.aria-expanded]="isOpen()"
            aria-controls="products-submenu"
            (click)="toggle()"
            (mouseenter)="open()"
            (keydown.escape)="close()"
          >
            Products
            <span aria-hidden="true" class="caret" [class.up]="isOpen()">&#9662;</span>
          </button>

          @if (isOpen()) {
            <ul id="products-submenu" class="submenu" role="menu">
              <li role="none">
                <a role="menuitem" href="#products/software" (click)="close()">Software</a>
              </li>
              <li role="none">
                <a role="menuitem" href="#products/hardware" (click)="close()">Hardware</a>
              </li>
              <li role="none">
                <a role="menuitem" href="#products/services" (click)="close()">Services</a>
              </li>
            </ul>
          }
        </li>
        <li class="item">
          <a href="#contact">Contact</a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .topnav {
      background: #1f2937;
      font-family: system-ui, sans-serif;
    }
    .menu-bar {
      display: flex;
      align-items: center;
      gap: 4px;
      list-style: none;
      margin: 0;
      padding: 0 16px;
      height: 56px;
    }
    .brand { color: #fff; font-weight: 700; margin-right: 16px; }
    .item { position: relative; }
    .item > a, .dropdown-trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      color: #e5e7eb;
      text-decoration: none;
      background: none;
      border: none;
      font: inherit;
      cursor: pointer;
      border-radius: 4px;
    }
    .item > a:hover, .dropdown-trigger:hover { background: #374151; color: #fff; }
    .item > a:focus-visible, .dropdown-trigger:focus-visible, .submenu a:focus-visible {
      outline: 3px solid #60a5fa;
      outline-offset: -3px;
    }
    .caret { font-size: 0.75rem; transition: transform 0.15s ease; }
    .caret.up { transform: rotate(180deg); }
    .submenu {
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 180px;
      margin: 0;
      padding: 6px 0;
      list-style: none;
      background: #fff;
      border-radius: 6px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
      z-index: 100;
    }
    .submenu a {
      display: block;
      padding: 10px 16px;
      color: #1f2937;
      text-decoration: none;
    }
    .submenu a:hover { background: #eff6ff; color: #1d4ed8; }
  `],
})
export class NavSubmenuComponent {
  readonly isOpen = signal(false);

  constructor(private host: ElementRef<HTMLElement>) {}

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
