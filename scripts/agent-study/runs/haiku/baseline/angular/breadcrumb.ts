import { Component } from '@angular/core';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="crumbs">
        @for (crumb of crumbs; track crumb.label; let last = $last) {
          <li>
            @if (!last) {
              <a [href]="crumb.href">{{ crumb.label }}</a>
              <svg class="chevron" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            } @else {
              <span aria-current="page">{{ crumb.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [`
    .crumbs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      list-style: none;
      margin: 0;
      padding: 0;
      font-family: system-ui, sans-serif;
      font-size: 0.95rem;
    }
    .crumbs li { display: flex; align-items: center; gap: 6px; }
    a { color: #1a73e8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    a:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; border-radius: 2px; }
    span[aria-current='page'] { color: #333; font-weight: 600; }
    .chevron { color: #777; }
  `],
})
export class BreadcrumbComponent {
  readonly crumbs = [
    { label: 'Home', href: '#' },
    { label: 'Products', href: '#products' },
    { label: 'Laptops', href: '#products/laptops' },
  ];
}
