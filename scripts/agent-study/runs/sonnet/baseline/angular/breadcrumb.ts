import { Component } from '@angular/core';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  template: `
    <nav aria-label="Breadcrumb">
      <ol>
        @for (c of crumbs; track c.label; let last = $last) {
          <li>
            @if (last) {
              <span aria-current="page">{{ c.label }}</span>
            } @else {
              <a [href]="c.href">{{ c.label }}</a>
              <svg class="sep" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [`
    ol { display: flex; align-items: center; flex-wrap: wrap; list-style: none; margin: 0; padding: 0; gap: 6px; }
    li { display: inline-flex; align-items: center; gap: 6px; }
    a { color: #1d4ed8; text-decoration: underline; }
    a:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; border-radius: 2px; }
    .sep { color: #555; }
    [aria-current=page] { font-weight: 600; color: #111; }
  `],
})
export class Breadcrumb {
  crumbs = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#products' },
    { label: 'Laptops', href: '#laptops' },
  ];
}
