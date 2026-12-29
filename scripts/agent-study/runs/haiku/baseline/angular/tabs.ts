import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tabs">
      <div role="tablist" aria-label="Item sections" class="tablist">
        @for (tab of tabs; track tab.id; let i = $index) {
          <button
            type="button"
            role="tab"
            class="tab"
            [id]="'tab-' + tab.id"
            [attr.aria-selected]="activeTab() === tab.id"
            [attr.aria-controls]="'panel-' + tab.id"
            [attr.tabindex]="activeTab() === tab.id ? 0 : -1"
            [class.active]="activeTab() === tab.id"
            (click)="activeTab.set(tab.id)"
            (keydown)="onKeydown($event, i)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      @for (tab of tabs; track tab.id) {
        @if (activeTab() === tab.id) {
          <div
            role="tabpanel"
            class="panel"
            [id]="'panel-' + tab.id"
            [attr.aria-labelledby]="'tab-' + tab.id"
          >
            <p>{{ tab.content }}</p>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .tablist {
      display: flex;
      border-bottom: 2px solid #ddd;
      gap: 4px;
    }
    .tab {
      padding: 10px 18px;
      background: none;
      border: none;
      border-bottom: 3px solid transparent;
      margin-bottom: -2px;
      cursor: pointer;
      font: inherit;
      color: #444;
    }
    .tab.active {
      color: #1a73e8;
      border-bottom-color: #1a73e8;
      font-weight: 600;
    }
    .tab:focus-visible { outline: 3px solid #1a73e8; outline-offset: -3px; }
    .panel { padding: 16px; }
    .panel p { margin: 0; line-height: 1.6; }
  `],
})
export class TabsComponent {
  readonly tabs = [
    { id: 'overview', label: 'Overview', content: 'A summary of the item, its status, and key attributes.' },
    { id: 'details', label: 'Details', content: 'Detailed specifications, owner information, and configuration values.' },
    { id: 'history', label: 'History', content: 'A chronological log of changes made to this item.' },
  ];

  readonly activeTab = signal<string>('overview');

  onKeydown(event: KeyboardEvent, index: number): void {
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % this.tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + this.tabs.length) % this.tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = this.tabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      const tab = this.tabs[next];
      this.activeTab.set(tab.id);
      document.getElementById('tab-' + tab.id)?.focus();
    }
  }
}
