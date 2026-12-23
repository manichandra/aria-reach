import { Component, ElementRef, QueryList, ViewChildren, signal } from '@angular/core';

@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <div class="accordion">
      @for (f of faqs; track f.id) {
        <h3 class="heading">
          <button
            #hdr
            type="button"
            class="trigger"
            [id]="'acc-btn-' + f.id"
            [attr.aria-expanded]="isOpen(f.id)"
            [attr.aria-controls]="'acc-panel-' + f.id"
            (click)="toggle(f.id)"
            (keydown)="onKey($event, $index)"
          >
            <span>{{ f.q }}</span>
            <svg class="chev" [class.open]="isOpen(f.id)" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </h3>
        <div class="panel" role="region" [id]="'acc-panel-' + f.id" [attr.aria-labelledby]="'acc-btn-' + f.id" [hidden]="!isOpen(f.id)">
          <p>{{ f.a }}</p>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; }
      .accordion { border: 1px solid #6b7280; border-radius: 8px; overflow: hidden; }
      .heading { margin: 0; border-top: 1px solid #6b7280; font-size: 1rem; }
      .heading:first-child { border-top: none; }
      .trigger {
        display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 1rem; text-align: left;
        font: inherit; font-weight: 600; padding: 0.9rem 1rem; min-height: 44px; background: #f9fafb; color: #1f2937;
        border: none; cursor: pointer;
      }
      .trigger:hover { background: #e5e7eb; }
      .trigger:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
      .chev { flex: none; transition: transform 0.2s; }
      .chev.open { transform: rotate(180deg); }
      .panel { padding: 0.9rem 1rem; background: #fff; }
      .panel[hidden] { display: none; }
      p { margin: 0; line-height: 1.5; }
      @media (prefers-reduced-motion: reduce) { .chev { transition: none; } }
    `,
  ],
})
export class AccordionComponent {
  @ViewChildren('hdr') hdrs!: QueryList<ElementRef<HTMLButtonElement>>;
  openIds = signal<string[]>([]);
  faqs = [
    { id: 'q1', q: 'How do I reset my password?', a: 'Choose "Forgot password" on the sign-in page and follow the emailed link to set a new password.' },
    { id: 'q2', q: 'Can I change my subscription plan?', a: 'Yes. Open Billing in your account settings and select a different plan. Changes apply at the next billing cycle.' },
    { id: 'q3', q: 'How do I contact support?', a: 'Email support or use the chat widget on weekdays between 9am and 5pm Eastern time.' },
  ];

  isOpen(id: string): boolean {
    return this.openIds().includes(id);
  }

  toggle(id: string): void {
    this.openIds.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  onKey(e: KeyboardEvent, i: number): void {
    const n = this.faqs.length;
    let next = -1;
    if (e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      this.hdrs.toArray()[next].nativeElement.focus();
    }
  }
}
