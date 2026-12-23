import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="rating" role="radiogroup" aria-label="Rating" (keydown)="onKey($event)">
      @for (n of stars; track n) {
        <button
          type="button"
          role="radio"
          class="star"
          [id]="'star-' + n"
          [attr.aria-checked]="value() === n"
          [attr.aria-label]="n + (n === 1 ? ' star' : ' stars')"
          [attr.tabindex]="(value() === n || (value() === 0 && n === 1)) ? 0 : -1"
          [class.filled]="n <= (hover() || value())"
          (click)="value.set(n)"
          (mouseenter)="hover.set(n)"
          (mouseleave)="hover.set(0)"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>
        </button>
      }
    </div>
    <p role="status">{{ value() ? 'Rating: ' + value() + ' out of 5' : 'No rating yet' }}</p>
  `,
  styles: [`
    .rating { display: inline-flex; gap: 2px; }
    .star { padding: 2px; border: 0; background: none; cursor: pointer; color: #767676; line-height: 0; }
    .star svg { fill: none; }
    .star.filled { color: #d97706; }
    .star.filled svg { fill: currentColor; }
    .star:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; border-radius: 4px; }
  `],
})
export class StarRating {
  stars = [1, 2, 3, 4, 5];
  value = signal(0);
  hover = signal(0);

  onKey(e: KeyboardEvent) {
    let v = this.value();
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = Math.min(5, v + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = Math.max(1, v - 1);
    else return;
    e.preventDefault();
    this.value.set(v);
    (document.getElementById('star-' + v) as HTMLElement)?.focus();
  }
}
