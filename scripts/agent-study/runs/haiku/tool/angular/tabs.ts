import { Component, QueryList, ViewChildren, ElementRef, signal } from '@angular/core';

interface TabDef {
  id: string;
  label: string;
  content: string;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tabs">
      <div class="tablist" role="tablist" aria-label="Item sections">
        @for (tab of tabs; track tab.id; let i = $index) {
          <button
            #tabButton
            type="button"
            role="tab"
            class="tab"
            [id]="'tab-' + tab.id"
            [attr.aria-selected]="selectedIndex() === i"
            [attr.aria-controls]="'panel-' + tab.id"
            [attr.tabindex]="selectedIndex() === i ? 0 : -1"
            (click)="select(i)"
            (keydown)="onKeydown($event, i)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      @for (tab of tabs; track tab.id; let i = $index) {
        @if (selectedIndex() === i) {
          <div
            class="panel"
            role="tabpanel"
            [id]="'panel-' + tab.id"
            [attr.aria-labelledby]="'tab-' + tab.id"
            tabindex="0"
          >
            <p>{{ tab.content }}</p>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .tablist { display: flex; border-bottom: 2px solid #d0d0d0; }
    .tab {
      padding: 0.6rem 1.1rem; margin-bottom: -2px; border: 0; border-bottom: 2px solid transparent;
      background: none; font: inherit; color: #444; cursor: pointer;
    }
    .tab[aria-selected='true'] { color: #0b4ea2; border-bottom-color: #0b4ea2; font-weight: 600; }
    .tab:focus-visible, .panel:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .panel { padding: 1rem 0; }
  `],
})
export class TabsComponent {
  @ViewChildren('tabButton') tabButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly tabs: TabDef[] = [
    { id: 'overview', label: 'Overview', content: 'A summary of the item and its current status.' },
    { id: 'details', label: 'Details', content: 'Specifications, dimensions and ownership information.' },
    { id: 'history', label: 'History', content: 'A log of every change made to this item.' },
  ];

  readonly selectedIndex = signal(0);

  select(index: number): void {
    this.selectedIndex.set(index);
  }

  onKeydown(event: KeyboardEvent, index: number): void {
    const count = this.tabs.length;
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % count;
        break;
      case 'ArrowLeft':
        next = (index - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
    }

    if (next !== null) {
      event.preventDefault();
      this.select(next);
      this.tabButtons.get(next)?.nativeElement.focus();
    }
  }
}
