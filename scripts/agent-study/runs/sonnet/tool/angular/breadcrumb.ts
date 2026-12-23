import { Component } from '@angular/core';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  template: `
    <nav aria-label="Breadcrumb">
      <ol>
        <li>
          <a href="#home">Home</a>
          <svg class="sep" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </li>
        <li>
          <a href="#products">Products</a>
          <svg class="sep" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </li>
        <li><a href="#laptops" aria-current="page">Laptops</a></li>
      </ol>
    </nav>
  `,
  styles: [`
    ol { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 0; padding: 0; list-style: none; }
    li { display: inline-flex; align-items: center; gap: 4px; }
    a { color: #1a56db; text-decoration: underline; }
    a[aria-current='page'] { color: #111; text-decoration: none; font-weight: 600; }
    a:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; border-radius: 2px; }
    .sep { color: #555; }
  `],
})
export class BreadcrumbComponent {}
