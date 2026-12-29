import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <nav aria-label="Pagination">
      <ul>
        <li>
          <button type="button" class="pg" aria-label="Previous page" [disabled]="page() === 1" (click)="go(page() - 1)">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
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
          <button type="button" class="pg" aria-label="Next page" [disabled]="page() === pages.length" (click)="go(page() + 1)">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
        </li>
      </ul>
    </nav>
    <p role="status">Page {{ page() }} of {{ pages.length }}</p>
  `,
  styles: [`
    ul { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
    .pg { display: inline-flex; align-items: center; justify-content: center; min-width: 36px; height: 36px; border: 1px solid #888; border-radius: 6px; background: #fff; color: #111; font: inherit; cursor: pointer; }
    .pg.current { background: #1a56db; border-color: #1a56db; color: #fff; }
    .pg:disabled { opacity: .5; cursor: not-allowed; }
    .pg:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
  `],
})
export class PaginationComponent {
  pages = [1, 2, 3, 4, 5];
  page = signal(1);

  go(p: number) {
    if (p >= 1 && p <= this.pages.length) this.page.set(p);
  }
}
