import { Component, ElementRef, QueryList, ViewChildren, signal } from '@angular/core';

@Component({
  selector: 'app-tabs',
  standalone: true,
  template: `
    <div class="tabs">
      <div role="tablist" aria-label="Project information" (keydown)="onKey($event)">
        @for (t of tabs; track t.id) {
          <button
            #tabBtn
            type="button"
            role="tab"
            class="tab"
            [id]="'tab-' + t.id"
            [attr.aria-selected]="active() === $index"
            [attr.aria-controls]="'panel-' + t.id"
            [attr.tabindex]="active() === $index ? 0 : -1"
            (click)="select($index)"
          >{{ t.label }}</button>
        }
      </div>
      @for (t of tabs; track t.id) {
        <div
          role="tabpanel"
          class="panel"
          tabindex="0"
          [id]="'panel-' + t.id"
          [attr.aria-labelledby]="'tab-' + t.id"
          [hidden]="active() !== $index"
        >
          <h3>{{ t.label }}</h3>
          <p>{{ t.body }}</p>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      [role='tablist'] { display: flex; gap: 0.25rem; border-bottom: 2px solid #6b7280; }
      .tab {
        font: inherit; font-weight: 600; padding: 0.7rem 1.1rem; min-height: 44px; background: #f3f4f6; color: #1f2937;
        border: 2px solid transparent; border-bottom: none; border-radius: 6px 6px 0 0; cursor: pointer; margin-bottom: -2px;
      }
      .tab:hover { background: #e5e7eb; }
      .tab[aria-selected='true'] { background: #fff; color: #1e3a8a; border-color: #6b7280; border-bottom: 2px solid #fff; box-shadow: inset 0 3px 0 #1d4ed8; }
      .tab:focus-visible, .panel:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .panel { padding: 1rem; border: 2px solid #6b7280; border-top: none; border-radius: 0 0 6px 6px; }
      .panel[hidden] { display: none; }
      h3 { margin: 0 0 0.5rem; }
      p { margin: 0; line-height: 1.5; }
    `,
  ],
})
export class TabsComponent {
  @ViewChildren('tabBtn') btns!: QueryList<ElementRef<HTMLButtonElement>>;
  active = signal(0);
  tabs = [
    { id: 'overview', label: 'Overview', body: 'A high-level summary of the project, its goals and current status.' },
    { id: 'details', label: 'Details', body: 'Detailed specifications, requirements, owners and deadlines for the project.' },
    { id: 'history', label: 'History', body: 'A chronological record of changes, approvals and milestones.' },
  ];

  select(i: number, focus = false): void {
    this.active.set(i);
    if (focus) this.btns.toArray()[i].nativeElement.focus();
  }

  onKey(e: KeyboardEvent): void {
    const n = this.tabs.length;
    const cur = this.active();
    let next = -1;
    if (e.key === 'ArrowRight') next = (cur + 1) % n;
    else if (e.key === 'ArrowLeft') next = (cur - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      this.select(next, true);
    }
  }
}
