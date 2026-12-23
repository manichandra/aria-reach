import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section class="carousel" aria-roledescription="carousel" aria-label="Featured landscapes">
      <div class="viewport" aria-live="polite" aria-atomic="true">
        @for (s of slides; track s.title) {
          <div
            class="slide"
            role="group"
            aria-roledescription="slide"
            [attr.aria-label]="$index + 1 + ' of ' + slides.length"
            [hidden]="current() !== $index"
          >
            <svg viewBox="0 0 400 200" role="img" [attr.aria-label]="s.alt" preserveAspectRatio="xMidYMid slice">
              <rect width="400" height="200" [attr.fill]="s.bg" />
              <circle cx="320" cy="55" r="26" [attr.fill]="s.accent" />
              <path d="M0 200V140l90-60 80 50 70-40 160 90v20z" [attr.fill]="s.accent" opacity="0.85" />
            </svg>
            <p class="caption">{{ s.title }}</p>
          </div>
        }
      </div>
      <div class="controls">
        <button type="button" class="nav" aria-label="Previous slide" (click)="go(current() - 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <div class="dots" role="group" aria-label="Choose slide">
          @for (s of slides; track s.title) {
            <button
              type="button"
              class="dot"
              [attr.aria-label]="'Go to slide ' + ($index + 1)"
              [attr.aria-current]="current() === $index ? 'true' : null"
              (click)="go($index)"
            ><span class="dot-mark" [class.active]="current() === $index"></span></button>
          }
        </div>
        <button type="button" class="nav" aria-label="Next slide" (click)="go(current() + 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; max-width: 28rem; }
      .viewport { border-radius: 8px; overflow: hidden; border: 1px solid #6b7280; }
      .slide[hidden] { display: none; }
      svg[role='img'] { display: block; width: 100%; height: auto; }
      .caption { margin: 0; padding: 0.6rem 0.9rem; background: #f3f4f6; font-weight: 600; }
      .controls { display: flex; align-items: center; justify-content: space-between; margin-top: 0.5rem; }
      .nav { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; background: #fff; color: #1f2937; border: 2px solid #4b5563; border-radius: 50%; cursor: pointer; }
      .nav:hover { background: #e5e7eb; }
      .dots { display: flex; gap: 0.1rem; }
      .dot { display: inline-flex; align-items: center; justify-content: center; min-width: 32px; min-height: 44px; padding: 0; background: transparent; border: none; cursor: pointer; border-radius: 6px; }
      .dot-mark { display: block; width: 14px; height: 14px; box-sizing: border-box; border: 2px solid #374151; border-radius: 50%; background: #fff; }
      .dot-mark.active { background: #1d4ed8; border-color: #1e3a8a; transform: scale(1.25); }
      button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    `,
  ],
})
export class CarouselComponent {
  current = signal(0);
  slides = [
    { title: 'Misty mountains', alt: 'Illustration of blue mountains under a pale sun', bg: '#1e3a8a', accent: '#fbbf24' },
    { title: 'Evergreen valley', alt: 'Illustration of green hills with a bright sun', bg: '#064e3b', accent: '#a7f3d0' },
    { title: 'Desert dusk', alt: 'Illustration of orange dunes at dusk', bg: '#7c2d12', accent: '#fdba74' },
  ];

  go(i: number): void {
    const n = this.slides.length;
    this.current.set((i + n) % n);
  }
}
