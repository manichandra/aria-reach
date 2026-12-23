import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-carousel',
  standalone: true,
  template: `
    <section class="carousel" aria-roledescription="carousel" aria-label="Featured images">
      <div class="viewport">
        <div class="track" [style.transform]="'translateX(-' + index() * 100 + '%)'" aria-live="polite">
          @for (s of slides; track s.title; let i = $index) {
            <div
              class="slide"
              role="group"
              aria-roledescription="slide"
              [attr.aria-label]="(i + 1) + ' of ' + slides.length"
              [attr.aria-hidden]="i !== index()"
              [style.background]="s.bg"
            >
              <svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/></svg>
              <span>{{ s.title }}</span>
            </div>
          }
        </div>
        <button type="button" class="arrow prev" aria-label="Previous slide" (click)="go(index() - 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
        </button>
        <button type="button" class="arrow next" aria-label="Next slide" (click)="go(index() + 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </div>
      <div class="dots">
        @for (s of slides; track s.title; let i = $index) {
          <button
            type="button"
            class="dot"
            [class.active]="i === index()"
            [attr.aria-label]="'Go to slide ' + (i + 1)"
            [attr.aria-current]="i === index() ? 'true' : null"
            (click)="go(i)"
          ></button>
        }
      </div>
    </section>
  `,
  styles: [`
    .carousel { width: 420px; max-width: 100%; }
    .viewport { position: relative; overflow: hidden; border-radius: 10px; }
    .track { display: flex; transition: transform .35s ease; }
    .slide { flex: 0 0 100%; height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #fff; font-size: 1.25rem; font-weight: 600; }
    .arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 50%; background: rgba(255,255,255,.9); color: #111; cursor: pointer; }
    .prev { left: 8px; }
    .next { right: 8px; }
    .dots { display: flex; justify-content: center; gap: 8px; margin-top: 10px; }
    .dot { width: 12px; height: 12px; padding: 0; border-radius: 50%; border: 2px solid #1d4ed8; background: #fff; cursor: pointer; }
    .dot.active { background: #1d4ed8; }
    .arrow:focus-visible, .dot:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `],
})
export class Carousel {
  slides = [
    { title: 'Mountain sunrise', bg: '#1e3a8a' },
    { title: 'Forest trail', bg: '#166534' },
    { title: 'Desert dunes', bg: '#9a3412' },
    { title: 'Ocean waves', bg: '#155e75' },
  ];
  index = signal(0);

  go(i: number) {
    const n = this.slides.length;
    this.index.set(((i % n) + n) % n);
  }
}
