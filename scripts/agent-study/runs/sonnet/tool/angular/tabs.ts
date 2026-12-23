import { Component, ElementRef, signal, viewChildren } from '@angular/core';

@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tablist" role="tablist" aria-label="Item information" (keydown)="onKey($event)">
      @for (tab of tabs; track tab.id; let i = $index) {
        <button
          type="button"
          role="tab"
          #tabBtn
          [id]="'tab-' + tab.id"
          [attr.aria-selected]="selected() === i"
          [attr.aria-controls]="'panel-' + tab.id"
          [attr.tabindex]="selected() === i ? 0 : -1"
          [class.active]="selected() === i"
          (click)="select(i)"
        >
          {{ tab.label }}
        </button>
      }
    </div>
    @for (tab of tabs; track tab.id; let i = $index) {
      <div
        role="tabpanel"
        tabindex="0"
        [id]="'panel-' + tab.id"
        [attr.aria-labelledby]="'tab-' + tab.id"
        [hidden]="selected() !== i"
      >
        <p>{{ tab.content }}</p>
      </div>
    }
  `,
  styles: [`
    .tablist { display: flex; gap: 4px; border-bottom: 2px solid #ccc; }
    [role=tab] { padding: 8px 16px; border: 0; border-bottom: 3px solid transparent; background: transparent; color: #333; font: inherit; cursor: pointer; }
    [role=tab].active { border-bottom-color: #1a56db; color: #1a56db; font-weight: 600; }
    [role=tab]:focus-visible, [role=tabpanel]:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    [role=tabpanel] { padding: 16px 4px; }
  `],
})
export class TabsComponent {
  tabs = [
    { id: 'overview', label: 'Overview', content: 'A high-level summary of the item and its purpose.' },
    { id: 'details', label: 'Details', content: 'Specifications, dimensions, and other detailed information.' },
    { id: 'history', label: 'History', content: 'A log of changes and past activity for this item.' },
  ];
  selected = signal(0);
  buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  select(i: number) {
    this.selected.set(i);
  }

  onKey(e: KeyboardEvent) {
    const n = this.tabs.length;
    let next = this.selected();
    switch (e.key) {
      case 'ArrowRight': next = (next + 1) % n; break;
      case 'ArrowLeft': next = (next - 1 + n) % n; break;
      case 'Home': next = 0; break;
      case 'End': next = n - 1; break;
      default: return;
    }
    e.preventDefault();
    this.selected.set(next);
    this.buttons()[next].nativeElement.focus();
  }
}
