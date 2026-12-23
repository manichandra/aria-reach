import { Component } from '@angular/core';

/**
 * Pagination inside a labelled nav landmark. Previous/next are icon buttons
 * with text names. At the ends they use aria-disabled rather than disabled, so
 * focus is not lost. The current page carries aria-current="page", and the
 * page change is announced through a status region.
 */
@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul class="pager">
        <li>
          <button
            type="button"
            class="pg-btn"
            aria-label="Previous page"
            [attr.aria-disabled]="current === 1"
            (click)="go(current - 1)"
          >
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>

        @for (page of pages; track page) {
          <li>
            <button
              type="button"
              class="pg-num"
              [attr.aria-label]="'Page ' + page"
              [attr.aria-current]="page === current ? 'page' : null"
              (click)="go(page)"
            >
              {{ page }}
            </button>
          </li>
        }

        <li>
          <button
            type="button"
            class="pg-btn"
            aria-label="Next page"
            [attr.aria-disabled]="current === pages.length"
            (click)="go(current + 1)"
          >
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>
      </ul>
    </nav>

    <p class="sr-only" role="status" aria-live="polite">
      Page {{ current }} of {{ pages.length }}
    </p>
  `,
  styles: [`
    .pager {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .pg-btn,
    .pg-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2.5rem;
      height: 2.5rem;
      padding: 0 0.5rem;
      font: inherit;
      border: 2px solid #757575;
      border-radius: 4px;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    .pg-num[aria-current='page'] {
      background: #1a4480;
      border-color: #1a4480;
      color: #ffffff;
      font-weight: 700;
    }
    .pg-btn[aria-disabled='true'] {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .pg-btn:focus-visible,
    .pg-num:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `],
})
export class PaginationComponent {
  readonly pages = [1, 2, 3, 4, 5];
  current = 1;

  go(page: number): void {
    if (page < 1 || page > this.pages.length || page === this.current) {
      return;
    }
    this.current = page;
  }
}
