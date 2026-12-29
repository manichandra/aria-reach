import { Component, signal } from '@angular/core';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <div class="accordion">
      @for (item of items; track item.id; let i = $index) {
        <h3 class="heading">
          <button
            type="button"
            class="trigger"
            [id]="'accordion-header-' + item.id"
            [attr.aria-expanded]="isExpanded(i)"
            [attr.aria-controls]="'accordion-panel-' + item.id"
            (click)="toggle(i)"
          >
            <span>{{ item.question }}</span>
            <svg
              class="chevron"
              [class.open]="isExpanded(i)"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </h3>
        <div
          class="panel"
          [id]="'accordion-panel-' + item.id"
          role="region"
          [attr.aria-labelledby]="'accordion-header-' + item.id"
          [hidden]="!isExpanded(i)"
        >
          <p>{{ item.answer }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .accordion { max-width: 640px; border: 1px solid #d0d0d0; border-radius: 6px; }
    .heading { margin: 0; font-size: 1rem; }
    .trigger {
      display: flex; align-items: center; justify-content: space-between; width: 100%;
      padding: 0.9rem 1rem; border: 0; background: #f7f7f7; font: inherit; font-weight: 600;
      text-align: left; cursor: pointer;
    }
    .trigger:focus-visible { outline: 3px solid #1a73e8; outline-offset: -3px; }
    .chevron { transition: transform 0.2s ease; flex-shrink: 0; }
    .chevron.open { transform: rotate(180deg); }
    .panel { padding: 0.9rem 1rem; border-top: 1px solid #d0d0d0; }
    .panel p { margin: 0; }
  `],
})
export class AccordionComponent {
  readonly items: FaqItem[] = [
    {
      id: 'shipping',
      question: 'How long does shipping take?',
      answer: 'Standard shipping takes 3 to 5 business days within the continental United States.',
    },
    {
      id: 'returns',
      question: 'Can I return an item?',
      answer: 'Yes. Items may be returned within 30 days of delivery in their original condition.',
    },
    {
      id: 'warranty',
      question: 'Does the product come with a warranty?',
      answer: 'Every product includes a one-year limited warranty covering manufacturing defects.',
    },
  ];

  private readonly expanded = signal<boolean[]>(this.items.map(() => false));

  isExpanded(index: number): boolean {
    return this.expanded()[index];
  }

  toggle(index: number): void {
    this.expanded.update((state) => state.map((open, i) => (i === index ? !open : open)));
  }
}
