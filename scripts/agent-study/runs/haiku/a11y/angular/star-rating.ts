import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';

/**
 * 5-star rating built as a radio group (WAI-ARIA radio group pattern). Each
 * star is a native button with role="radio" and an accessible name such as
 * "3 stars". Arrow keys move and select, and only the checked star (or the
 * first star when unrated) is in the tab order.
 */
@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="rating">
      <span id="rating-label" class="rating-label">Your rating</span>

      <div role="radiogroup" aria-labelledby="rating-label" class="stars">
        @for (star of stars; track star; let i = $index) {
          <button
            #starBtn
            type="button"
            role="radio"
            class="star"
            [attr.aria-label]="star + (star === 1 ? ' star' : ' stars')"
            [attr.aria-checked]="rating === star"
            [attr.tabindex]="rating === star || (rating === 0 && i === 0) ? 0 : -1"
            [class.filled]="star <= rating"
            (click)="setRating(star)"
            (keydown)="onKeydown($event, star)"
          >
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="32" height="32">
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
                fill="currentColor"
              />
            </svg>
          </button>
        }
      </div>

      <p class="rating-text" aria-live="polite">
        {{ rating ? rating + ' out of 5 stars' : 'No rating yet' }}
      </p>
    </div>
  `,
  styles: [`
    .rating {
      color: #1a1a1a;
    }
    .rating-label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    .stars {
      display: inline-flex;
      gap: 0.25rem;
    }
    .star {
      padding: 0.125rem;
      border: 2px solid transparent;
      border-radius: 4px;
      background: none;
      color: #757575;
      cursor: pointer;
    }
    .star.filled {
      color: #8f5e00;
    }
    .star:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .rating-text {
      font-size: 0.875rem;
      margin: 0.5rem 0 0;
    }
  `],
})
export class StarRatingComponent {
  @ViewChildren('starBtn') starEls!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly stars = [1, 2, 3, 4, 5];
  rating = 0;

  setRating(value: number): void {
    this.rating = value;
  }

  onKeydown(event: KeyboardEvent, star: number): void {
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = star >= 5 ? 1 : star + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = star <= 1 ? 5 : star - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.setRating(next);
    this.starEls.get(next - 1)?.nativeElement.focus();
  }
}
