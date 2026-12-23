import { Component } from '@angular/core';

interface Crumb {
  label: string;
  href: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="crumbs">
        @for (crumb of crumbs; track crumb.href; let last = $last) {
          <li class="crumb">
            @if (!last) {
              <a [href]="crumb.href">{{ crumb.label }}</a>
              <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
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
    .crumbs { display: flex; flex-wrap: wrap; align-items: center; margin: 0; padding: 0; list-style: none; font-family: system-ui, sans-serif; }
    .crumb { display: inline-flex; align-items: center; }
    a { color: #0b4ea2; }
    a:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; border-radius: 2px; }
    [aria-current='page'] { font-weight: 600; color: #1d1d1f; }
    .chevron { margin: 0 0.5rem; color: #6b6b6b; }
  `],
})
export class BreadcrumbComponent {
  readonly crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Laptops', href: '/products/laptops' },
  ];
}
