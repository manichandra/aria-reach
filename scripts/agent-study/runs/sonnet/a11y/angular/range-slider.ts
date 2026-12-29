import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-range-slider',
  standalone: true,
  template: `
    <div class="group">
      <span id="rs-label" class="label">Volume</span>
      <div class="row">
        <div
          #track
          class="track"
          (pointerdown)="onDown($event)"
          (pointermove)="onMove($event)"
          (pointerup)="onUp($event)"
          (pointercancel)="onUp($event)"
        >
          <div class="fill" [style.width.%]="value()"></div>
          <div
            #thumb
            class="thumb"
            role="slider"
            tabindex="0"
            aria-labelledby="rs-label"
            aria-orientation="horizontal"
            aria-valuemin="0"
            aria-valuemax="100"
            [attr.aria-valuenow]="value()"
            [attr.aria-valuetext]="value() + ' percent'"
            [style.left.%]="value()"
            (keydown)="onKey($event)"
          ></div>
        </div>
        <output class="out" aria-hidden="true">{{ value() }}</output>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .group { max-width: 22rem; }
      .label { display: block; font-weight: 600; margin-bottom: 0.4rem; }
      .row { display: flex; align-items: center; gap: 1rem; }
      .track { position: relative; flex: 1; height: 8px; margin: 18px 14px; background: #d1d5db; border: 1px solid #4b5563; border-radius: 4px; touch-action: none; cursor: pointer; }
      .track::before { content: ''; position: absolute; inset: -18px -14px; }
      .fill { position: absolute; left: 0; top: 0; bottom: 0; background: #1d4ed8; border-radius: 4px; pointer-events: none; }
      .thumb { position: absolute; top: 50%; width: 28px; height: 28px; margin: -14px 0 0 -14px; box-sizing: border-box; background: #fff; border: 3px solid #1e3a8a; border-radius: 50%; cursor: grab; }
      .thumb:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
      .out { min-width: 2.5rem; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class RangeSliderComponent {
  @ViewChild('track', { static: true }) track!: ElementRef<HTMLElement>;
  @ViewChild('thumb', { static: true }) thumb!: ElementRef<HTMLElement>;
  value = signal(50);
  private dragging = false;

  private set(v: number): void {
    this.value.set(Math.max(0, Math.min(100, Math.round(v))));
  }

  private fromPointer(e: PointerEvent): void {
    const r = this.track.nativeElement.getBoundingClientRect();
    this.set(((e.clientX - r.left) / r.width) * 100);
  }

  onDown(e: PointerEvent): void {
    e.preventDefault();
    this.dragging = true;
    this.track.nativeElement.setPointerCapture(e.pointerId);
    this.thumb.nativeElement.focus();
    this.fromPointer(e);
  }

  onMove(e: PointerEvent): void {
    if (this.dragging) this.fromPointer(e);
  }

  onUp(e: PointerEvent): void {
    this.dragging = false;
    if (this.track.nativeElement.hasPointerCapture(e.pointerId)) {
      this.track.nativeElement.releasePointerCapture(e.pointerId);
    }
  }

  onKey(e: KeyboardEvent): void {
    const v = this.value();
    let next: number | null = null;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp': next = v + 1; break;
      case 'ArrowLeft':
      case 'ArrowDown': next = v - 1; break;
      case 'PageUp': next = v + 10; break;
      case 'PageDown': next = v - 10; break;
      case 'Home': next = 0; break;
      case 'End': next = 100; break;
    }
    if (next !== null) {
      e.preventDefault();
      this.set(next);
    }
  }
}
