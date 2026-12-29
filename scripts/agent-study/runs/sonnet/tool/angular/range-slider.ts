import { Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-range-slider',
  standalone: true,
  template: `
    <div class="wrap">
      <span id="vol-label">Volume</span>
      <div class="track" #track (pointerdown)="onDown($event)">
        <div class="fill" [style.width.%]="value()"></div>
        <div
          class="thumb"
          role="slider"
          tabindex="0"
          aria-labelledby="vol-label"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="value()"
          [style.left.%]="value()"
          (keydown)="onKey($event)"
        ></div>
      </div>
      <output aria-hidden="true">{{ value() }}</output>
    </div>
  `,
  styles: [`
    .wrap { display: flex; align-items: center; gap: 12px; color: #111; }
    .track { position: relative; width: 220px; height: 8px; border-radius: 4px; background: #d1d5db; cursor: pointer; touch-action: none; }
    .fill { height: 100%; border-radius: 4px; background: #1a56db; }
    .thumb { position: absolute; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; border: 2px solid #1a56db; border-radius: 50%; background: #fff; }
    .thumb:focus-visible { outline: 3px solid #1a56db; outline-offset: 3px; }
    output { min-width: 2.5em; font-variant-numeric: tabular-nums; }
  `],
})
export class RangeSliderComponent {
  value = signal(50);
  track = viewChild<ElementRef<HTMLElement>>('track');

  private setFromX(clientX: number) {
    const el = this.track()?.nativeElement;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pct = Math.round(((clientX - r.left) / r.width) * 100);
    this.value.set(Math.max(0, Math.min(100, pct)));
  }

  onDown(e: PointerEvent) {
    this.setFromX(e.clientX);
    const move = (ev: PointerEvent) => this.setFromX(ev.clientX);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>('[role=slider]')?.focus();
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
    this.value.set(Math.max(0, Math.min(100, n)));
  }
}
