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
              <a [href]="c.href" aria-current="page">{{ c.label }}</a>
            } @else {
              <a [href]="c.href">{{ c.label }}</a>
              <svg class="sep" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      ol { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; margin: 0; padding: 0; list-style: none; }
      li { display: inline-flex; align-items: center; gap: 0.25rem; }
      a { display: inline-block; padding: 0.6rem 0.4rem; color: #1d4ed8; text-decoration: underline; border-radius: 4px; }
      a:hover { color: #1e3a8a; }
      a:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
      a[aria-current='page'] { color: #1f2937; font-weight: 700; text-decoration: none; }
      .sep { color: #4b5563; flex: none; }
    `,
  ],
})
export class BreadcrumbComponent {
  crumbs = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#products' },
    { label: 'Laptops', href: '#laptops' },
  ];
}
