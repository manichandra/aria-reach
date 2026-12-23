import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-nav-submenu',
  standalone: true,
  template: `
    <nav aria-label="Main" (keydown.escape)="open.set(false)">
      <ul class="bar">
        <li><a href="#home">Home</a></li>
        <li class="has-sub">
          <button
            type="button"
            aria-controls="products-sub"
            [attr.aria-expanded]="open()"
            (click)="open.set(!open())"
          >
            Products
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <ul id="products-sub" class="sub" [hidden]="!open()">
            <li><a href="#laptops">Laptops</a></li>
            <li><a href="#phones">Phones</a></li>
            <li><a href="#accessories">Accessories</a></li>
          </ul>
        </li>
        <li><a href="#about">About</a></li>
      </ul>
    </nav>
  `,
  styles: [`
    .bar { display: flex; gap: 8px; margin: 0; padding: 8px 12px; list-style: none; background: #111; border-radius: 6px; }
    .bar a, .bar button { display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; border: 0; border-radius: 4px; background: transparent; color: #fff; font: inherit; text-decoration: none; cursor: pointer; }
    .bar a:hover, .bar button:hover { background: #374151; }
    .bar a:focus-visible, .bar button:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
    .has-sub { position: relative; }
    .sub { position: absolute; top: 100%; left: 0; min-width: 160px; margin: 4px 0 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #888; border-radius: 6px; z-index: 10; }
    .sub a { display: block; color: #111; }
    .sub a:hover { background: #e5e7eb; }
    .sub a:focus-visible { outline-color: #1a56db; }
  `],
})
export class NavSubmenuComponent {
  open = signal(false);
}
