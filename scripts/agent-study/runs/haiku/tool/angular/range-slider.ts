import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-volume-slider',
  standalone: true,
  template: `
    <div class="volume">
      <span id="volume-label" class="label">Volume</span>
      <div class="row">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        </svg>

        <div
          #track
          class="track"
          role="slider"
          tabindex="0"
          aria-labelledby="volume-label"
          aria-orientation="horizontal"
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
    </div>
  `,
  styles: [`
    .volume { width: 320px; font-family: system-ui, sans-serif; }
    .label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
    .row { display: flex; align-items: center; gap: 0.75rem; }
    .track {
      position: relative; flex: 1; height: 6px; border-radius: 3px; background: #d0d0d0;
      cursor: pointer; touch-action: none;
    }
    .track:focus-visible { outline: 3px solid #1a73e8; outline-offset: 8px; }
    .fill { position: absolute; top: 0; left: 0; height: 100%; border-radius: 3px; background: #0b4ea2; }
    .thumb {
      position: absolute; top: 50%; width: 20px; height: 20px; border-radius: 50%;
      background: #fff; border: 2px solid #0b4ea2; transform: translate(-50%, -50%);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    }
    .value { width: 2.5rem; text-align: right; font-variant-numeric: tabular-nums; }
  `],
})
export class VolumeSliderComponent {
  @ViewChild('track') trackRef?: ElementRef<HTMLDivElement>;

  readonly value = signal(50);
  private dragging = false;

  onPointerDown(event: PointerEvent): void {
    this.dragging = true;
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
    this.setFromPointer(event);
  }

  onPointerMove(event: PointerEvent): void {
    if (this.dragging) {
      this.setFromPointer(event);
    }
  }

  onPointerUp(event: PointerEvent): void {
    this.dragging = false;
    (event.target as HTMLElement).releasePointerCapture(event.pointerId);
  }

  onKeydown(event: KeyboardEvent): void {
    const current = this.value();
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = current + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = current - 1;
        break;
      case 'PageUp':
        next = current + 10;
        break;
      case 'PageDown':
        next = current - 10;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 100;
        break;
    }

    if (next !== null) {
      event.preventDefault();
      this.setValue(next);
    }
  }

  private setFromPointer(event: PointerEvent): void {
    const track = this.trackRef?.nativeElement;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    this.setValue(Math.round(ratio * 100));
  }

  private setValue(next: number): void {
    this.value.set(Math.min(100, Math.max(0, next)));
  }
}
