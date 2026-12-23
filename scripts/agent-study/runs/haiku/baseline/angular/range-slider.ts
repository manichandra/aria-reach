import { Component, ElementRef, ViewChild, computed, signal } from '@angular/core';

@Component({
  selector: 'app-range-slider',
  standalone: true,
  template: `
    <div class="volume">
      <span id="volume-label" class="label">Volume</span>
      <div
        #track
        class="track"
        role="slider"
        tabindex="0"
        aria-labelledby="volume-label"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="value()"
        [attr.aria-valuetext]="value() + ' percent'"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerUp($event)"
        (keydown)="onKeydown($event)"
      >
        <div class="fill" [style.width.%]="value()"></div>
        <div class="thumb" [style.left.%]="value()"></div>
      </div>
      <span class="value" aria-hidden="true">{{ value() }}</span>
    </div>
  `,
  styles: [`
    .volume {
      display: flex;
      align-items: center;
      gap: 14px;
      width: 360px;
      font-family: system-ui, sans-serif;
    }
    .label { font-size: 0.95rem; color: #222; min-width: 56px; }
    .track {
      position: relative;
      flex: 1;
      height: 6px;
      background: #ddd;
      border-radius: 3px;
      cursor: pointer;
      touch-action: none;
    }
    .track:focus-visible { outline: 3px solid #1a73e8; outline-offset: 8px; }
    .fill {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background: #1a73e8;
      border-radius: 3px;
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 18px;
      height: 18px;
      transform: translate(-50%, -50%);
      background: #fff;
      border: 2px solid #1a73e8;
      border-radius: 50%;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }
    .value { min-width: 32px; text-align: right; font-variant-numeric: tabular-nums; color: #333; }
  `],
})
export class RangeSliderComponent {
  @ViewChild('track', { static: true }) trackRef!: ElementRef<HTMLDivElement>;

  readonly value = signal(50);
  readonly min = 0;
  readonly max = 100;

  private dragging = false;

  onPointerDown(event: PointerEvent): void {
    this.dragging = true;
    this.trackRef.nativeElement.setPointerCapture(event.pointerId);
    this.updateFromPointer(event);
  }

  onPointerMove(event: PointerEvent): void {
    if (this.dragging) {
      this.updateFromPointer(event);
    }
  }

  onPointerUp(event: PointerEvent): void {
    this.dragging = false;
    if (this.trackRef.nativeElement.hasPointerCapture(event.pointerId)) {
      this.trackRef.nativeElement.releasePointerCapture(event.pointerId);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 1;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        this.setValue(this.value() + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        this.setValue(this.value() - step);
        break;
      case 'Home':
        event.preventDefault();
        this.setValue(this.min);
        break;
      case 'End':
        event.preventDefault();
        this.setValue(this.max);
        break;
    }
  }

  private updateFromPointer(event: PointerEvent): void {
    const rect = this.trackRef.nativeElement.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    this.setValue(this.min + ratio * (this.max - this.min));
  }

  private setValue(raw: number): void {
    const clamped = Math.min(this.max, Math.max(this.min, Math.round(raw)));
    this.value.set(clamped);
  }
}
