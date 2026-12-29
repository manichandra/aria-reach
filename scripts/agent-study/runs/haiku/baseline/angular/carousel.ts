import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section class="carousel" aria-roledescription="carousel" aria-label="Featured images">
      <div class="viewport">
        <div class="track" [style.transform]="'translateX(-' + index() * 100 + '%)'">
          @for (slide of slides; track slide.id; let i = $index) {
            <figure
              class="slide"
              role="group"
              aria-roledescription="slide"
              [attr.aria-label]="(i + 1) + ' of ' + slides.length"
              [attr.aria-hidden]="i !== index()"
            >
              <div class="image" [style.background]="slide.color"></div>
              <figcaption>{{ slide.caption }}</figcaption>
            </figure>
          }
        </div>

        <button
          type="button"
          class="arrow prev"
          aria-label="Previous slide"
          (click)="prev()"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          class="arrow next"
          aria-label="Next slide"
          (click)="next()"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="dots" role="tablist" aria-label="Choose slide">
        @for (slide of slides; track slide.id; let i = $index) {
          <button
            type="button"
            role="tab"
            class="dot"
            [class.active]="i === index()"
            [attr.aria-selected]="i === index()"
            [attr.aria-label]="'Go to slide ' + (i + 1)"
            (click)="goTo(i)"
          ></button>
        }
      </div>
    </section>
  `,
  styles: [`
    .carousel { max-width: 560px; font-family: system-ui, sans-serif; }
    .viewport {
      position: relative;
      overflow: hidden;
      border-radius: 8px;
      background: #eee;
    }
    .track {
      display: flex;
      transition: transform 0.4s ease;
    }
    .slide { flex: 0 0 100%; margin: 0; }
    .image { height: 300px; }
    figcaption {
      padding: 10px 14px;
      background: #fff;
      font-size: 0.95rem;
      color: #222;
    }
    .arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 40px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.9);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
      cursor: pointer;
      color: #222;
    }
    .arrow.prev { left: 10px; }
    .arrow.next { right: 10px; }
    .arrow:focus-visible, .dot:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .dots {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 12px;
    }
    .dot {
      width: 10px;
      height: 10px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: #bbb;
      cursor: pointer;
    }
    .dot.active { background: #1a73e8; }
  `],
})
export class CarouselComponent {
  readonly slides = [
    { id: 1, color: 'linear-gradient(135deg, #4facfe, #00f2fe)', caption: 'Mountain lake at sunrise' },
    { id: 2, color: 'linear-gradient(135deg, #43e97b, #38f9d7)', caption: 'Green valley in spring' },
    { id: 3, color: 'linear-gradient(135deg, #fa709a, #fee140)', caption: 'Desert sunset over the dunes' },
  ];

  readonly index = signal(0);

  next(): void {
    this.index.update((i) => (i + 1) % this.slides.length);
  }

  prev(): void {
    this.index.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  goTo(i: number): void {
    this.index.set(i);
  }
}
