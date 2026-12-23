import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tabs">
      <div role="tablist" aria-label="Sections" (keydown)="onKey($event)">
        @for (t of tabs; track t.id; let i = $index) {
          <button
            type="button"
            role="tab"
            class="tab"
            [id]="'tab-' + t.id"
            [attr.aria-selected]="active() === i"
            [attr.aria-controls]="'panel-' + t.id"
            [attr.tabindex]="active() === i ? 0 : -1"
            (click)="select(i)"
          >{{ t.label }}</button>
        }
      </div>
      @for (t of tabs; track t.id; let i = $index) {
        <div
          role="tabpanel"
          class="panel"
          tabindex="0"
          [id]="'panel-' + t.id"
          [attr.aria-labelledby]="'tab-' + t.id"
          [hidden]="active() !== i"
        >
          <h3>{{ t.label }}</h3>
          <p>{{ t.text }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    [role=tablist] { display: flex; border-bottom: 2px solid #ddd; }
    .tab { font: inherit; padding: 10px 18px; border: 0; background: none; cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; color: #444; }
    .tab[aria-selected=true] { border-bottom-color: #1d4ed8; color: #111; font-weight: 600; }
    .tab:focus-visible, .panel:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
    .panel { padding: 16px; }
    .panel[hidden] { display: none; }
    h3 { margin: 0 0 8px; }
  `],
})
export class Tabs {
  tabs = [
    { id: 'overview', label: 'Overview', text: 'A high-level summary of the project and its goals.' },
    { id: 'details', label: 'Details', text: 'Specifications, requirements and configuration details.' },
    { id: 'history', label: 'History', text: 'A log of recent changes and releases.' },
  ];
  active = signal(0);

  select(i: number) {
    this.active.set(i);
  }
  onKey(e: KeyboardEvent) {
    const n = this.tabs.length;
    let i = this.active();
    if (e.key === 'ArrowRight') i = (i + 1) % n;
    else if (e.key === 'ArrowLeft') i = (i - 1 + n) % n;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    else return;
    e.preventDefault();
    this.active.set(i);
    (document.getElementById('tab-' + this.tabs[i].id) as HTMLElement)?.focus();
  }
}
