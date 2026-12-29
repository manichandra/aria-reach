import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <div class="accordion">
      @for (f of faqs; track f.id; let i = $index) {
        <h3>
          <button
            type="button"
            class="head"
            [id]="'acc-h-' + f.id"
            [attr.aria-expanded]="openIdx() === i"
            [attr.aria-controls]="'acc-p-' + f.id"
            (click)="toggle(i)"
          >
            <span>{{ f.q }}</span>
            <svg class="chev" [class.open]="openIdx() === i" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </h3>
        <div
          class="body"
          role="region"
          [id]="'acc-p-' + f.id"
          [attr.aria-labelledby]="'acc-h-' + f.id"
          [hidden]="openIdx() !== i"
        >
          <p>{{ f.a }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .accordion { border: 1px solid #ccc; border-radius: 8px; max-width: 520px; overflow: hidden; }
    h3 { margin: 0; border-top: 1px solid #ccc; }
    h3:first-child { border-top: 0; }
    .head { display: flex; width: 100%; justify-content: space-between; align-items: center; font: inherit; font-weight: 600; text-align: left; padding: 14px 16px; background: #f7f7f7; border: 0; cursor: pointer; }
    .head:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
    .chev { transition: transform .2s; flex: none; }
    .chev.open { transform: rotate(180deg); }
    .body { padding: 0 16px; }
    .body[hidden] { display: none; }
    .body p { margin: 12px 0; }
  `],
})
export class Accordion {
  faqs = [
    { id: 1, q: 'What is your return policy?', a: 'You can return any item within 30 days of purchase for a full refund.' },
    { id: 2, q: 'How long does shipping take?', a: 'Standard shipping takes 3 to 5 business days within the continental US.' },
    { id: 3, q: 'Do you offer customer support?', a: 'Yes, our support team is available by chat and email every day from 9am to 6pm.' },
  ];
  openIdx = signal<number | null>(null);

  toggle(i: number) {
    this.openIdx.set(this.openIdx() === i ? null : i);
  }
}
