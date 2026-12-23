import { Component } from '@angular/core';

interface Slide {
  id: string;
  alt: string;
  caption: string;
  from: string;
  to: string;
}

/**
 * Image carousel using the APG carousel roles (region, roledescription,
 * slide groups). Only the current slide is shown and exposed; hidden slides
 * are removed from the accessibility tree. Previous/next and dot buttons are
 * labelled, and the current dot has aria-current. There is no auto-rotation,
 * so no pause control is needed.
 */
@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section class="carousel" aria-roledescription="carousel" aria-label="Featured images">
      <div class="viewport">
        @for (slide of slides; track slide.id; let i = $index) {
          <div
            class="slide"
            role="group"
            aria-roledescription="slide"
            [attr.aria-label]="i + 1 + ' of ' + slides.length"
            [hidden]="i !== current"
          >
            <svg role="img" [attr.aria-label]="slide.alt" class="art" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient [attr.id]="'grad-' + slide.id" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" [attr.stop-color]="slide.from" />
                  <stop offset="1" [attr.stop-color]="slide.to" />
                </linearGradient>
              </defs>
              <rect width="600" height="340" [attr.fill]="'url(#grad-' + slide.id + ')'" />
              <circle cx="460" cy="110" r="60" fill="rgba(255,255,255,0.35)" />
              <path d="M0 280 L180 170 L320 260 L430 200 L600 300 L600 340 L0 340 Z" fill="rgba(0,0,0,0.25)" />
            </svg>
            <p class="caption">{{ slide.caption }}</p>
          </div>
        }
      </div>

      <div class="controls">
        <button type="button" class="arrow" aria-label="Previous slide" (click)="prev()">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div class="dots" role="group" aria-label="Choose slide">
          @for (slide of slides; track slide.id; let i = $index) {
            <button
              type="button"
              class="dot"
              [attr.aria-label]="'Show slide ' + (i + 1)"
              [attr.aria-current]="i === current ? 'true' : null"
              (click)="goTo(i)"
            ></button>
          }
        </div>

        <button type="button" class="arrow" aria-label="Next slide" (click)="next()">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
            <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  `,
  styles: [`
    .carousel {
      max-width: 600px;
      color: #1a1a1a;
    }
    .viewport {
      border-radius: 6px;
      overflow: hidden;
      background: #ffffff;
    }
    .slide .art {
      display: block;
      width: 100%;
      height: auto;
    }
    .caption {
      margin: 0;
      padding: 0.75rem 1rem;
      font-weight: 600;
      background: #ffffff;
    }
    .controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 0.75rem;
    }
    .arrow {
      display: inline-flex;
      padding: 0.375rem;
      border: 2px solid #1a1a1a;
      border-radius: 50%;
      background: #ffffff;
      color: #1a1a1a;
      cursor: pointer;
    }
    .dots {
      display: flex;
      gap: 0.5rem;
    }
    .dot {
      width: 14px;
      height: 14px;
      padding: 0;
      border: 2px solid #1a1a1a;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
    }
    .dot[aria-current='true'] {
      background: #1a1a1a;
    }
    .arrow:focus-visible,
    .dot:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
  `],
})
export class CarouselComponent {
  readonly slides: Slide[] = [
    {
      id: 'lake',
      alt: 'Mountain lake at dusk',
      caption: 'Mountain lake at dusk',
      from: '#2e6f95',
      to: '#1b3a5c',
    },
    {
      id: 'forest',
      alt: 'Pine forest in morning light',
      caption: 'Pine forest in morning light',
      from: '#4f7d3a',
      to: '#1f3b17',
    },
    {
      id: 'desert',
      alt: 'Sand dunes under a clear sky',
      caption: 'Sand dunes under a clear sky',
      from: '#c27a2c',
      to: '#6b3d12',
    },
  ];

  current = 0;

  goTo(index: number): void {
    this.current = (index + this.slides.length) % this.slides.length;
  }

  next(): void {
    this.goTo(this.current + 1);
  }

  prev(): void {
    this.goTo(this.current - 1);
  }
}
