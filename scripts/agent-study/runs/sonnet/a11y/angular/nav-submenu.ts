import { Component, ElementRef, HostListener, ViewChild, inject, signal } from '@angular/core';

@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav aria-label="Main">
      <ul class="bar">
        <li><a href="#home" class="link" aria-current="page">Home</a></li>
        <li class="has-sub" (keydown.escape)="onEscape($event)" (focusout)="onFocusOut($event)">
          <button
            #trigger
            type="button"
            class="link trigger"
            aria-controls="ns-sub"
            [attr.aria-expanded]="open()"
            (click)="toggle()"
          >
            Products
            <svg class="chev" [class.open]="open()" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <ul id="ns-sub" class="sub" [hidden]="!open()">
            <li><a href="#laptops" class="link">Laptops</a></li>
            <li><a href="#phones" class="link">Phones</a></li>
            <li><a href="#accessories" class="link">Accessories</a></li>
          </ul>
        </li>
        <li><a href="#about" class="link">About</a></li>
      </ul>
    </nav>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; }
      .bar { display: flex; gap: 0.25rem; margin: 0; padding: 0 0.5rem; list-style: none; background: #1f2937; border-radius: 8px; }
      li { position: relative; }
      .link {
        display: flex; align-items: center; gap: 0.4rem; min-height: 44px; padding: 0 1rem; font: inherit; font-weight: 600;
        color: #fff; background: transparent; border: none; text-decoration: none; cursor: pointer; border-radius: 6px;
      }
      .link:hover { background: #374151; text-decoration: underline; }
      .link:focus-visible { outline: 3px solid #fbbf24; outline-offset: -3px; }
      .link[aria-current='page'] { box-shadow: inset 0 -4px 0 #93c5fd; }
      .chev { transition: transform 0.15s; }
      .chev.open { transform: rotate(180deg); }
      .sub { position: absolute; top: 100%; left: 0; z-index: 10; min-width: 12rem; margin: 0; padding: 0.25rem; list-style: none; background: #fff; border: 1px solid #6b7280; border-radius: 6px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25); }
      .sub[hidden] { display: none; }
      .sub .link { color: #1f2937; }
      .sub .link:hover { background: #e5e7eb; }
      .sub .link:focus-visible { outline-color: #1d4ed8; }
      @media (prefers-reduced-motion: reduce) { .chev { transition: none; } }
    `,
  ],
})
export class NavSubmenuComponent {
  private host = inject(ElementRef) as ElementRef<HTMLElement>;
  @ViewChild('trigger', { static: true }) trigger!: ElementRef<HTMLButtonElement>;
  open = signal(false);

  toggle(): void {
    this.open.update((v) => !v);
  }

  onEscape(e: Event): void {
    if (this.open()) {
      e.stopPropagation();
      this.open.set(false);
      this.trigger.nativeElement.focus();
    }
  }

  onFocusOut(e: FocusEvent): void {
    const li = e.currentTarget as HTMLElement;
    const to = e.relatedTarget as Node | null;
    if (to && !li.contains(to)) this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
}
