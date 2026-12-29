import { Component } from '@angular/core';

interface Crumb {
  label: string;
  href: string;
}

/**
 * Breadcrumb trail inside a labelled nav landmark. Links use an ordered list,
 * the current page is marked with aria-current="page", and the chevron
 * separators are decorative (aria-hidden).
 */
@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="crumbs">
        @for (crumb of crumbs; track crumb.label; let last = $last) {
          <li class="crumb">
            @if (!last) {
              <a [attr.href]="crumb.href">{{ crumb.label }}</a>
              <svg
                aria-hidden="true"
                focusable="false"
                class="separator"
                viewBox="0 0 24 24"
                width="16"
                height="16"
              >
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
      gap: 0.375rem;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 0.975rem;
      color: #1a1a1a;
    }
    .crumb {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
    }
    a {
      color: #1a4480;
      text-decoration: underline;
    }
    a:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    [aria-current='page'] {
      font-weight: 700;
    }
    .separator {
      color: #595959;
    }
  `],
})
export class BreadcrumbComponent {
  readonly crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Laptops', href: '/products/laptops' },
  ];
}
