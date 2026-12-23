import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="star-rating" role="radiogroup" aria-label="Rating" (mouseleave)="hover.set(0)">
      @for (star of stars; track star) {
        <button
          type="button"
          role="radio"
          class="star"
          [class.filled]="star <= displayValue()"
          [attr.aria-checked]="rating() === star"
          [attr.aria-label]="star + (star === 1 ? ' star' : ' stars')"
          [attr.tabindex]="rating() === star || (rating() === 0 && star === 1) ? 0 : -1"
          (mouseenter)="hover.set(star)"
          (click)="setRating(star)"
          (keydown)="onKeydown($event)"
        >
          &#9733;
        </button>
      }
      <span class="text" aria-live="polite">{{ rating() ? rating() + ' of 5' : 'No rating yet' }}</span>
    </div>
  `,
  styles: [`
    .star-rating {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-family: system-ui, sans-serif;
    }
    .star {
      font-size: 2rem;
      line-height: 1;
      padding: 0 2px;
      border: none;
      background: none;
      color: #ccc;
      cursor: pointer;
    }
    .star.filled { color: #f5b301; }
    .star:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; border-radius: 4px; }
    .text { margin-left: 10px; font-size: 0.875rem; color: #555; }
  `],
})
export class StarRatingComponent {
  readonly stars = [1, 2, 3, 4, 5];
  readonly rating = signal(0);
  readonly hover = signal(0);

  displayValue(): number {
    return this.hover() || this.rating();
  }

  setRating(star: number): void {
    this.rating.set(star);
  }

  onKeydown(event: KeyboardEvent): void {
    const current = this.rating() || 1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.rating.set(Math.min(5, current + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.rating.set(Math.max(1, current - 1));
    }
  }
}
