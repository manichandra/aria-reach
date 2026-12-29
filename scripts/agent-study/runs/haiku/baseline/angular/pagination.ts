import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul class="pagination">
        <li>
          <button
            type="button"
            class="icon-btn"
            aria-label="Previous page"
            [disabled]="currentPage() === 1"
            (click)="goTo(currentPage() - 1)"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>

        @for (page of pages; track page) {
          <li>
            <button
              type="button"
              class="page-btn"
              [class.active]="page === currentPage()"
              [attr.aria-current]="page === currentPage() ? 'page' : null"
              [attr.aria-label]="'Page ' + page"
              (click)="goTo(page)"
            >
              {{ page }}
            </button>
          </li>
        }

        <li>
          <button
            type="button"
            class="icon-btn"
            aria-label="Next page"
            [disabled]="currentPage() === totalPages"
            (click)="goTo(currentPage() + 1)"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>
      </ul>
      <p class="status" aria-live="polite">Page {{ currentPage() }} of {{ totalPages }}</p>
    </nav>
  `,
  styles: [`
    .pagination {
      display: flex;
      align-items: center;
      gap: 6px;
      list-style: none;
      margin: 0;
      padding: 0;
      font-family: system-ui, sans-serif;
    }
    .icon-btn, .page-btn {
      min-width: 36px;
      height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
      color: #222;
      cursor: pointer;
      font: inherit;
    }
    .page-btn.active {
      background: #1a73e8;
      border-color: #1a73e8;
      color: #fff;
      font-weight: 600;
    }
    .icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .icon-btn:hover:not(:disabled), .page-btn:hover:not(.active) { background: #f0f4ff; }
    button:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .status { margin: 8px 0 0; font-size: 0.8rem; color: #666; }
  `],
})
export class PaginationComponent {
  readonly totalPages = 5;
  readonly pages = [1, 2, 3, 4, 5];
  readonly currentPage = signal(1);

  goTo(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage.set(page);
    }
  }
}
