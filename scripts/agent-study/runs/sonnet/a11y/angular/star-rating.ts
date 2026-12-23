import { Component, ElementRef, QueryList, ViewChildren, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="group">
      <span id="sr-label" class="label">Rate this product</span>
      <div class="stars" role="radiogroup" aria-labelledby="sr-label" (keydown)="onKey($event)">
        @for (n of stars; track n) {
          <span
            #star
            role="radio"
            class="star"
            [attr.aria-checked]="value() === n"
            [attr.aria-label]="n + (n === 1 ? ' star' : ' stars')"
            [attr.tabindex]="tabIndexFor(n)"
            (click)="set(n)"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                [attr.fill]="n <= value() ? '#b45309' : '#fff'"
                stroke="#78350f"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        }
      </div>
      <span class="value" aria-live="polite">{{ value() ? 'Rating: ' + value() + ' of 5' : 'No rating selected' }}</span>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .group { display: inline-flex; flex-direction: column; gap: 0.35rem; }
      .label { font-weight: 600; }
      .stars { display: flex; gap: 2px; }
      .star { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; cursor: pointer; border-radius: 6px; }
      .star:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
      .value { font-size: 0.9rem; color: #374151; }
    `,
  ],
})
export class StarRatingComponent {
  @ViewChildren('star') els!: QueryList<ElementRef<HTMLElement>>;
  readonly stars = [1, 2, 3, 4, 5];
  value = signal(0);

  tabIndexFor(n: number): number {
    const v = this.value();
    return v === n || (v === 0 && n === 1) ? 0 : -1;
  }

  set(n: number, focus = false): void {
    this.value.set(n);
    if (focus) this.els.toArray()[n - 1].nativeElement.focus();
  }

  onKey(e: KeyboardEvent): void {
    const v = this.value();
    let next = -1;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = v >= 5 ? 1 : v + 1; break;
      case 'ArrowLeft':
      case 'ArrowUp': next = v <= 1 ? 5 : v - 1; break;
      case 'Home': next = 1; break;
      case 'End': next = 5; break;
      case ' ': {
        const idx = this.els.toArray().findIndex((x) => x.nativeElement === document.activeElement);
        if (idx >= 0) { e.preventDefault(); this.set(idx + 1); }
        return;
      }
    }
    if (next > 0) {
      e.preventDefault();
      this.set(next, true);
    }
  }
}
