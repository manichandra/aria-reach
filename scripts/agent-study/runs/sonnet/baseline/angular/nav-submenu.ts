import { Component, ElementRef, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav aria-label="Main">
      <ul class="bar">
        <li><a href="#home">Home</a></li>
        <li class="has-sub">
          <button
            type="button"
            class="top"
            aria-haspopup="true"
            aria-controls="products-sub"
            [attr.aria-expanded]="open()"
            (click)="open.set(!open())"
            (keydown.escape)="open.set(false)"
          >
            Products
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          @if (open()) {
            <ul id="products-sub" class="sub" (keydown.escape)="open.set(false)">
              <li><a href="#laptops">Laptops</a></li>
              <li><a href="#phones">Phones</a></li>
              <li><a href="#accessories">Accessories</a></li>
            </ul>
          }
        </li>
        <li><a href="#about">About</a></li>
      </ul>
    </nav>
  `,
  styles: [`
    .bar { display: flex; align-items: center; gap: 4px; list-style: none; margin: 0; padding: 0 12px; background: #1f2937; border-radius: 8px; }
    .bar a, .top { display: inline-flex; align-items: center; gap: 6px; padding: 12px 14px; color: #fff; text-decoration: none; font: inherit; background: none; border: 0; cursor: pointer; border-radius: 6px; }
    .bar a:hover, .top:hover { background: #374151; }
    .bar a:focus-visible, .top:focus-visible, .sub a:focus-visible { outline: 3px solid #93c5fd; outline-offset: -3px; }
    .has-sub { position: relative; }
    .sub { position: absolute; top: 100%; left: 0; min-width: 180px; margin: 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #ccc; border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,.2); z-index: 10; }
    .sub a { display: block; color: #111; padding: 8px 12px; }
    .sub a:hover { background: #e5edff; }
  `],
})
export class NavSubmenu {
  open = signal(false);
  constructor(private host: ElementRef<HTMLElement>) {}

  @HostListener('document:click', ['$event'])
  onDoc(e: Event) {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
  @HostListener('focusout', ['$event'])
  onFocusOut(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (this.open() && next && !this.host.nativeElement.contains(next)) this.open.set(false);
  }
}
