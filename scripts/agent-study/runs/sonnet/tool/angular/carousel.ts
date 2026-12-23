import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section aria-roledescription="carousel" aria-label="Featured images" class="carousel">
      <div class="viewport" aria-live="polite">
        @for (s of slides; track s.id; let i = $index) {
          <figure
            role="group"
            aria-roledescription="slide"
            [attr.aria-label]="(i + 1) + ' of ' + slides.length"
            [hidden]="i !== index()"
            [style.background]="s.color"
          >
            <svg viewBox="0 0 200 120" role="img" [attr.aria-label]="s.alt" width="100%" height="200">
              <rect width="200" height="120" [attr.fill]="s.color" />
              <circle cx="100" cy="60" r="28" fill="rgba(255,255,255,.8)" />
            </svg>
            <figcaption>{{ s.alt }}</figcaption>
          </figure>
        }
      </div>
      <div class="controls">
        <button type="button" class="ic" aria-label="Previous slide" (click)="go(index() - 1)">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <div class="dots" role="group" aria-label="Choose slide">
          @for (s of slides; track s.id; let i = $index) {
            <button
              type="button"
              class="dot"
              [class.on]="i === index()"
              [attr.aria-label]="'Go to slide ' + (i + 1)"
              [attr.aria-current]="i === index() ? 'true' : null"
              (click)="go(i)"
            ></button>
          }
        </div>
        <button type="button" class="ic" aria-label="Next slide" (click)="go(index() + 1)">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </section>
  `,
  styles: [`
    .carousel { max-width: 420px; }
    figure { margin: 0; border-radius: 8px; overflow: hidden; }
    figcaption { padding: 8px; background: #fff; color: #111; }
    .controls { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
    .ic { display: inline-flex; padding: 6px; border: 1px solid #888; border-radius: 50%; background: #fff; color: #111; cursor: pointer; }
    .dots { display: flex; gap: 8px; }
    .dot { width: 14px; height: 14px; padding: 0; border: 2px solid #555; border-radius: 50%; background: #fff; cursor: pointer; }
    .dot.on { background: #1a56db; border-color: #1a56db; }
    button:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
  `],
})
export class CarouselComponent {
  slides = [
    { id: 1, color: '#2563eb', alt: 'Blue mountains at dawn' },
    { id: 2, color: '#047857', alt: 'Green forest path' },
    { id: 3, color: '#b45309', alt: 'Desert at sunset' },
    { id: 4, color: '#7c3aed', alt: 'Purple evening sky' },
  ];
  index = signal(0);

  go(i: number) {
    const n = this.slides.length;
    this.index.set(((i % n) + n) % n);
  }
}
