import { Component, signal } from '@angular/core';

interface Slide {
  title: string;
  color: string;
}

@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section class="carousel" aria-roledescription="carousel" aria-label="Featured images">
      <div class="viewport">
        @for (slide of slides; track slide.title; let i = $index) {
          <div
            class="slide"
            role="group"
            aria-roledescription="slide"
            [attr.aria-label]="(i + 1) + ' of ' + slides.length"
            [attr.aria-hidden]="current() !== i"
            [style.transform]="'translateX(' + (-current() * 100) + '%)'"
          >
            <svg viewBox="0 0 400 240" class="art" role="img" [attr.aria-label]="slide.title">
              <rect width="400" height="240" [attr.fill]="slide.color" />
              <circle cx="300" cy="90" r="50" fill="rgba(255,255,255,0.35)" />
              <polygon points="0,240 140,140 260,240" fill="rgba(0,0,0,0.25)" />
              <text x="24" y="220" font-size="20" font-family="system-ui, sans-serif" fill="#fff">{{ slide.title }}</text>
            </svg>
          </div>
        }
      </div>

      <div class="controls">
        <button type="button" class="icon-btn" aria-label="Previous slide" (click)="prev()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div class="dots">
          @for (slide of slides; track slide.title; let i = $index) {
            <button
              type="button"
              class="dot"
              [class.active]="current() === i"
              [attr.aria-label]="'Go to slide ' + (i + 1)"
              [attr.aria-current]="current() === i ? 'true' : null"
              (click)="goTo(i)"
            ></button>
          }
        </div>

        <button type="button" class="icon-btn" aria-label="Next slide" (click)="next()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  `,
  styles: [`
    .carousel { width: 400px; font-family: system-ui, sans-serif; }
    .viewport { position: relative; overflow: hidden; border-radius: 8px; height: 240px; }
    .slide {
      position: absolute; inset: 0; transition: transform 0.4s ease;
    }
    .slide { display: block; }
    .art { width: 100%; height: 100%; display: block; }
    .controls { display: flex; align-items: center; justify-content: space-between; margin-top: 0.75rem; }
    .icon-btn {
      width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid #b0b0b0; border-radius: 50%; background: #fff; cursor: pointer;
    }
    .dots { display: flex; gap: 8px; }
    .dot {
      width: 12px; height: 12px; padding: 0; border: 0; border-radius: 50%;
      background: #c4c4c4; cursor: pointer;
    }
    .dot.active { background: #0b4ea2; }
    .icon-btn:focus-visible, .dot:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
  `],
})
export class CarouselComponent {
  readonly slides: Slide[] = [
    { title: 'Mountain lake', color: '#2e6f95' },
    { title: 'Forest trail', color: '#3c7a3e' },
    { title: 'Desert dunes', color: '#b8733b' },
  ];

  readonly current = signal(0);

  next(): void {
    this.current.update((i) => (i + 1) % this.slides.length);
  }

  prev(): void {
    this.current.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  goTo(index: number): void {
    this.current.set(index);
  }
}
