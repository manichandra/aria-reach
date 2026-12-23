import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <h2 class="heading">Frequently asked questions</h2>
    @for (item of items; track item.id; let i = $index) {
      <div class="item">
        <h3>
          <button
            type="button"
            [id]="'acc-btn-' + item.id"
            [attr.aria-expanded]="openIndex() === i"
            [attr.aria-controls]="'acc-panel-' + item.id"
            (click)="toggle(i)"
          >
            <span>{{ item.q }}</span>
            <svg class="chev" [class.open]="openIndex() === i" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </h3>
        <div
          role="region"
          [id]="'acc-panel-' + item.id"
          [attr.aria-labelledby]="'acc-btn-' + item.id"
          [hidden]="openIndex() !== i"
        >
          <p>{{ item.a }}</p>
        </div>
      </div>
    }
  `,
  styles: [`
    .heading { font-size: 1.25rem; margin: 0 0 8px; }
    .item { border-bottom: 1px solid #ccc; }
    h3 { margin: 0; font-size: 1rem; }
    button { display: flex; width: 100%; justify-content: space-between; align-items: center; padding: 12px 8px; border: 0; background: transparent; color: #111; font: inherit; font-weight: 600; text-align: left; cursor: pointer; }
    button:focus-visible { outline: 3px solid #1a56db; outline-offset: -3px; }
    .chev { transition: transform .2s; }
    .chev.open { transform: rotate(180deg); }
    [role=region] p { margin: 0; padding: 4px 8px 16px; }
  `],
})
export class AccordionComponent {
  items = [
    { id: 'shipping', q: 'How long does shipping take?', a: 'Standard shipping takes 3 to 5 business days. Express options arrive in 1 to 2 days.' },
    { id: 'returns', q: 'What is your return policy?', a: 'You can return unused items within 30 days of delivery for a full refund.' },
    { id: 'support', q: 'How do I contact support?', a: 'Email support@example.com or use the contact form. We reply within one business day.' },
  ];
  openIndex = signal<number | null>(null);

  toggle(i: number) {
    this.openIndex.update((cur) => (cur === i ? null : i));
  }
}
