import { Component, ElementRef, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-range-slider',
  standalone: true,
  template: `
    <div class="wrap">
      <span id="vol-label" class="label">Volume</span>
      <div #track class="track" (pointerdown)="onDown($event)">
        <div class="fill" [style.width.%]="value()"></div>
        <div
          class="thumb"
          role="slider"
          tabindex="0"
          aria-labelledby="vol-label"
          aria-orientation="horizontal"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="value()"
          [style.left.%]="value()"
          (keydown)="onKey($event)"
        ></div>
      </div>
      <output class="out" aria-hidden="true">{{ value() }}</output>
    </div>
  `,
  styles: [`
    .wrap { display: flex; align-items: center; gap: 12px; width: 340px; }
    .label { font-weight: 600; }
    .track { position: relative; flex: 1; height: 6px; border-radius: 3px; background: #d1d5db; cursor: pointer; touch-action: none; margin: 10px 0; }
    .fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 3px; background: #1d4ed8; }
    .thumb { position: absolute; top: 50%; width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2px solid #1d4ed8; transform: translate(-50%, -50%); box-shadow: 0 1px 4px rgba(0,0,0,.3); }
    .thumb:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
    .out { min-width: 28px; text-align: right; }
  `],
})
export class RangeSlider {
  value = signal(50);
  @ViewChild('track') track!: ElementRef<HTMLElement>;

  private setFromX(x: number) {
    const r = this.track.nativeElement.getBoundingClientRect();
    const pct = ((x - r.left) / r.width) * 100;
    this.value.set(Math.round(Math.min(100, Math.max(0, pct))));
  }
  onDown(e: PointerEvent) {
    e.preventDefault();
    this.setFromX(e.clientX);
    (this.track.nativeElement.querySelector('.thumb') as HTMLElement).focus();
    const move = (ev: PointerEvent) => this.setFromX(ev.clientX);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }
  onKey(e: KeyboardEvent) {
    const v = this.value();
    let n = v;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowUp': n = v + 1; break;
      case 'ArrowLeft': case 'ArrowDown': n = v - 1; break;
      case 'PageUp': n = v + 10; break;
      case 'PageDown': n = v - 10; break;
      case 'Home': n = 0; break;
      case 'End': n = 100; break;
      default: return;
    }
    e.preventDefault();
    this.value.set(Math.min(100, Math.max(0, n)));
  }
}
