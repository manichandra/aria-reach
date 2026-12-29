import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul>
        <li>
          <button
            type="button"
            class="pg arrow"
            aria-label="Previous page"
            [attr.aria-disabled]="page() === 1"
            (click)="go(page() - 1)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
        </li>
        @for (p of pages; track p) {
          <li>
            <button
              type="button"
              class="pg"
              [class.current]="page() === p"
              [attr.aria-current]="page() === p ? 'page' : null"
              [attr.aria-label]="'Page ' + p"
              (click)="go(p)"
            >{{ p }}</button>
          </li>
        }
        <li>
          <button
            type="button"
            class="pg arrow"
            aria-label="Next page"
            [attr.aria-disabled]="page() === 5"
            (click)="go(page() + 1)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
        </li>
      </ul>
    </nav>
    <p class="status" role="status">Showing page {{ page() }} of 5</p>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      ul { display: flex; gap: 0.35rem; margin: 0; padding: 0; list-style: none; }
      .pg {
        display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 0.5rem;
        font: inherit; font-weight: 600; background: #fff; color: #1f2937; border: 2px solid #4b5563; border-radius: 6px; cursor: pointer;
      }
      .pg:hover { background: #e5e7eb; }
      .pg.current { background: #1d4ed8; color: #fff; border-color: #1e3a8a; }
      .pg[aria-disabled='true'] { color: #4b5563; background: #f3f4f6; border-style: dashed; cursor: not-allowed; }
      .pg:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .status { margin: 0.75rem 0 0; }
    `,
  ],
})
export class PaginationComponent {
  readonly pages = [1, 2, 3, 4, 5];
  page = signal(1);

  go(p: number): void {
    if (p < 1 || p > 5) return;
    this.page.set(p);
  }
}
