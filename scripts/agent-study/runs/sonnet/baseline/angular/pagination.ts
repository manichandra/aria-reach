import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul>
        <li>
          <button type="button" class="pg" aria-label="Previous page" [disabled]="page() === 1" (click)="go(page() - 1)">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
        </li>
        @for (p of pages; track p) {
          <li>
            <button
              type="button"
              class="pg"
              [class.current]="p === page()"
              [attr.aria-current]="p === page() ? 'page' : null"
              [attr.aria-label]="'Page ' + p"
              (click)="go(p)"
            >{{ p }}</button>
          </li>
        }
        <li>
          <button type="button" class="pg" aria-label="Next page" [disabled]="page() === 5" (click)="go(page() + 1)">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </li>
      </ul>
    </nav>
    <p role="status">Page {{ page() }} of 5</p>
  `,
  styles: [`
    ul { display: flex; gap: 4px; list-style: none; margin: 0; padding: 0; }
    .pg { min-width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; font: inherit; border: 1px solid #ccc; border-radius: 6px; background: #fff; cursor: pointer; }
    .pg:hover:not(:disabled) { background: #e5edff; }
    .pg.current { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
    .pg:disabled { opacity: .45; cursor: not-allowed; }
    .pg:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `],
})
export class Pagination {
  pages = [1, 2, 3, 4, 5];
  page = signal(1);
  go(p: number) {
    if (p >= 1 && p <= 5) this.page.set(p);
  }
}
