import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';

type TabId = 'overview' | 'details' | 'history';

/**
 * Tabs following the WAI-ARIA APG tabs pattern: roving tabindex, arrow keys
 * with wrap-around, Home/End, automatic activation, and tabpanels labelled by
 * their tabs.
 */
@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tabs">
      <div role="tablist" aria-label="Item information" class="tablist">
        @for (tab of tabs; track tab.id; let i = $index) {
          <button
            #tabBtn
            type="button"
            role="tab"
            class="tab"
            [id]="'tab-' + tab.id"
            [class.active]="selected === tab.id"
            [attr.aria-selected]="selected === tab.id"
            [attr.aria-controls]="'panel-' + tab.id"
            [attr.tabindex]="selected === tab.id ? 0 : -1"
            (click)="select(tab.id)"
            (keydown)="onKey($event, i)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      @for (tab of tabs; track tab.id) {
        <div
          role="tabpanel"
          class="panel"
          tabindex="0"
          [id]="'panel-' + tab.id"
          [attr.aria-labelledby]="'tab-' + tab.id"
          [hidden]="selected !== tab.id"
        >
          <p>{{ content[tab.id] }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .tablist {
      display: flex;
      gap: 0.25rem;
      border-bottom: 2px solid #757575;
    }
    .tab {
      font: inherit;
      padding: 0.5rem 1rem;
      border: 2px solid transparent;
      border-bottom: none;
      border-radius: 4px 4px 0 0;
      background: none;
      color: #1a1a1a;
      cursor: pointer;
    }
    .tab.active {
      background: #ffffff;
      border-color: #757575;
      border-bottom-color: #ffffff;
      font-weight: 700;
      margin-bottom: -2px;
    }
    .tab:focus-visible,
    .panel:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .panel {
      padding: 1rem;
      color: #1a1a1a;
    }
  `],
})
export class TabsComponent {
  @ViewChildren('tabBtn') tabEls!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'details', label: 'Details' },
    { id: 'history', label: 'History' },
  ];

  readonly content: Record<TabId, string> = {
    overview: 'A summary of this item, including its current status and owner.',
    details: 'Detailed attributes of this item, such as size, type and configuration.',
    history: 'A log of changes made to this item, newest first.',
  };

  selected: TabId = 'overview';

  select(id: TabId): void {
    this.selected = id;
  }

  onKey(event: KeyboardEvent, index: number): void {
    const count = this.tabs.length;
    let next: number;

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
      default:
        return;
    }

    event.preventDefault();
    this.select(this.tabs[next].id);
    this.tabEls.get(next)?.nativeElement.focus();
  }
}
