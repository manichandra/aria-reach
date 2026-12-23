import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="rating" role="radiogroup" aria-label="Rating">
      @for (star of stars; track star) {
        <button
          type="button"
          role="radio"
          class="star"
          [class.filled]="star <= (hovered() || value())"
          [attr.aria-checked]="star === value()"
          [attr.aria-label]="star + (star === 1 ? ' star' : ' stars')"
          [attr.tabindex]="star === (value() || 1) ? 0 : -1"
          (click)="setValue(star)"
          (mouseenter)="hovered.set(star)"
          (mouseleave)="hovered.set(0)"
          (keydown)="onKeydown($event, star)"
        >
          <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M12 2.5l2.94 6.02 6.64.96-4.8 4.68 1.13 6.6L12 17.6l-5.91 3.16 1.13-6.6-4.8-4.68 6.64-.96z"
              [attr.fill]="star <= (hovered() || value()) ? '#f5a623' : 'none'"
              stroke="#f5a623"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      }
      <span class="text" aria-live="polite">{{ value() ? value() + ' of 5 stars' : 'No rating yet' }}</span>
    </div>
  `,
  styles: [`
    .rating { display: inline-flex; align-items: center; gap: 2px; font-family: system-ui, sans-serif; }
    .star { padding: 2px; border: 0; background: none; cursor: pointer; border-radius: 4px; }
    .star:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .text { margin-left: 0.6rem; font-size: 0.9rem; color: #444; }
  `],
})
export class StarRatingComponent {
  readonly stars = [1, 2, 3, 4, 5];
  readonly value = signal(0);
  readonly hovered = signal(0);

  setValue(star: number): void {
    this.value.set(star);
  }

  onKeydown(event: KeyboardEvent, star: number): void {
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = Math.min(star + 1, 5);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = Math.max(star - 1, 1);
        break;
      case 'Home':
        next = 1;
        break;
      case 'End':
        next = 5;
        break;
    }
    if (next !== null) {
      event.preventDefault();
      this.setValue(next);
      const buttons = (event.target as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>('button');
      buttons?.[next - 1]?.focus();
    }
  }
}
