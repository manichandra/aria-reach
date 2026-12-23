import { Component } from '@angular/core';

/**
 * Custom volume slider (0-100) with no native range input. It uses
 * role="slider" with aria-valuemin/max/now and aria-valuetext, and supports
 * the APG slider keys: arrows step by 1, PageUp/PageDown by 10, Home and End
 * go to the ends. Pointer drag uses pointer capture so the drag keeps working
 * outside the track.
 */
@Component({
  selector: 'app-range-slider',
  standalone: true,
  template: `
    <div class="slider-wrap">
      <span id="volume-label" class="slider-label">Volume</span>

      <div class="slider-row">
        <div
          #track
          class="track"
          role="slider"
          tabindex="0"
          aria-labelledby="volume-label"
          aria-orientation="horizontal"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="value"
          [attr.aria-valuetext]="value + ' percent'"
          (keydown)="onKeydown($event)"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerUp($event)"
        >
          <div class="fill" [style.width.%]="value"></div>
          <div class="thumb" [style.left.%]="value" aria-hidden="true"></div>
        </div>
        <span class="value" aria-hidden="true">{{ value }}</span>
      </div>
    </div>
  `,
  styles: [`
    .slider-wrap {
      color: #1a1a1a;
      max-width: 22rem;
    }
    .slider-label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    .slider-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .track {
      position: relative;
      flex: 1;
      height: 8px;
      border-radius: 4px;
      background: #d0d0d0;
      cursor: pointer;
      touch-action: none;
      user-select: none;
    }
    .track:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 6px;
    }
    .fill {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      border-radius: 4px;
      background: #1a4480;
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 20px;
      height: 20px;
      transform: translate(-50%, -50%);
      border: 2px solid #1a4480;
      border-radius: 50%;
      background: #ffffff;
    }
    .value {
      min-width: 2.5rem;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
  `],
})
export class RangeSliderComponent {
  value = 50;
  private dragging = false;

  onKeydown(event: KeyboardEvent): void {
    let next: number;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = this.value + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = this.value - 1;
        break;
      case 'PageUp':
        next = this.value + 10;
        break;
      case 'PageDown':
        next = this.value - 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.setValue(next);
  }

  onPointerDown(event: PointerEvent): void {
    const track = event.currentTarget as HTMLElement;
    track.setPointerCapture(event.pointerId);
    this.dragging = true;
    track.focus();
    this.setValue(this.valueFromPointer(event, track));
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.dragging) {
      return;
    }
    this.setValue(this.valueFromPointer(event, event.currentTarget as HTMLElement));
  }

  onPointerUp(event: PointerEvent): void {
    this.dragging = false;
    const track = event.currentTarget as HTMLElement;
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
  }

  private valueFromPointer(event: PointerEvent, track: HTMLElement): number {
    const rect = track.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    return Math.round(ratio * 100);
  }

  private setValue(next: number): void {
    this.value = Math.min(100, Math.max(0, next));
  }
}
