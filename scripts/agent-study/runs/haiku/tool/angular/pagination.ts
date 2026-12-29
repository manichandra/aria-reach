import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul class="pager">
        <li>
          <button
            type="button"
            class="icon-btn"
            aria-label="Previous page"
            [disabled]="currentPage() === 1"
            (click)="goTo(currentPage() - 1)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>

        @for (page of pages; track page) {
          <li>
            <button
              type="button"
              class="page-btn"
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
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </li>
      </ul>
      <p class="summary" aria-live="polite">Page {{ currentPage() }} of {{ totalPages }}</p>
    </nav>
  `,
  styles: [`
    .pager { display: flex; align-items: center; gap: 0.35rem; margin: 0; padding: 0; list-style: none; font-family: system-ui, sans-serif; }
    .icon-btn, .page-btn {
      min-width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid #b0b0b0; border-radius: 4px; background: #fff; font: inherit; cursor: pointer;
    }
    .page-btn[aria-current='page'] { background: #0b4ea2; border-color: #0b4ea2; color: #fff; font-weight: 600; }
    .icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .icon-btn:focus-visible, .page-btn:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .summary { margin: 0.5rem 0 0; font-size: 0.85rem; color: #555; }
  `],
})
export class PaginationComponent {
  readonly totalPages = 5;
  readonly pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
  readonly currentPage = signal(1);

  goTo(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage.set(page);
    }
  }
}
