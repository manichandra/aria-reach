import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <fieldset>
      <legend>Rate this product</legend>
      <div class="stars">
        @for (n of stars; track n) {
          <label [class.filled]="n <= rating()">
            <input
              type="radio"
              name="rating"
              [value]="n"
              [checked]="rating() === n"
              (change)="rating.set(n)"
            />
            <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" focusable="false">
              <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" [attr.fill]="n <= rating() ? 'currentColor' : 'none'" />
            </svg>
            <span class="sr-only">{{ n }} star{{ n === 1 ? '' : 's' }}</span>
          </label>
        }
      </div>
      <p role="status">{{ rating() ? 'Your rating: ' + rating() + ' out of 5' : 'No rating yet' }}</p>
    </fieldset>
  `,
  styles: [`
    fieldset { border: 0; padding: 0; margin: 0; }
    legend { font-weight: 600; margin-bottom: 4px; }
    .stars { display: inline-flex; gap: 4px; }
    label { position: relative; display: inline-flex; color: #6b7280; cursor: pointer; }
    label.filled { color: #b45309; }
    input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
    label:has(input:focus-visible) { outline: 3px solid #1a56db; outline-offset: 2px; border-radius: 4px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  `],
})
export class StarRatingComponent {
  stars = [1, 2, 3, 4, 5];
  rating = signal(0);
}
