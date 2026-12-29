import { Component } from '@angular/core';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * FAQ accordion following the WAI-ARIA APG accordion pattern: each header is a
 * button inside a heading, aria-expanded reflects state, and each panel is
 * linked via aria-controls and labelled by its button.
 */
@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <div class="accordion">
      @for (item of items; track item.id) {
        <h3 class="acc-heading">
          <button
            type="button"
            class="acc-button"
            [id]="'acc-btn-' + item.id"
            [attr.aria-expanded]="isOpen(item.id)"
            [attr.aria-controls]="'acc-panel-' + item.id"
            (click)="toggle(item.id)"
          >
            <span>{{ item.question }}</span>
            <svg
              aria-hidden="true"
              focusable="false"
              class="chevron"
              [class.rotated]="isOpen(item.id)"
              viewBox="0 0 24 24"
              width="20"
              height="20"
            >
              <path d="M7 10l5 5 5-5z" fill="currentColor" />
            </svg>
          </button>
        </h3>
        <div
          role="region"
          class="acc-panel"
          [id]="'acc-panel-' + item.id"
          [attr.aria-labelledby]="'acc-btn-' + item.id"
          [hidden]="!isOpen(item.id)"
        >
          <p>{{ item.answer }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .accordion {
      border: 1px solid #757575;
      border-radius: 4px;
      max-width: 40rem;
      color: #1a1a1a;
    }
    .acc-heading {
      margin: 0;
      font-size: 1rem;
      border-top: 1px solid #757575;
    }
    .acc-heading:first-child {
      border-top: none;
    }
    .acc-button {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border: none;
      background: #ffffff;
      color: #1a1a1a;
      font: inherit;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }
    .acc-button:hover {
      background: #f0f0f0;
    }
    .acc-button:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: -3px;
    }
    .chevron {
      flex-shrink: 0;
      transition: transform 0.2s ease;
    }
    .chevron.rotated {
      transform: rotate(180deg);
    }
    .acc-panel {
      padding: 0 1rem 1rem;
    }
    .acc-panel p {
      margin: 0;
    }
  `],
})
export class AccordionComponent {
  readonly items: FaqItem[] = [
    {
      id: 'reset',
      question: 'How do I reset my password?',
      answer:
        'Select "Forgot password" on the sign-in page and follow the link sent to your email address.',
    },
    {
      id: 'payment',
      question: 'Which payment methods do you accept?',
      answer:
        'We accept major credit cards, debit cards and bank transfers for annual plans.',
    },
    {
      id: 'shipping',
      question: 'How long does shipping take?',
      answer:
        'Standard shipping usually arrives within five to seven business days.',
    },
  ];

  private readonly openState: Record<string, boolean> = {};

  isOpen(id: string): boolean {
    return !!this.openState[id];
  }

  toggle(id: string): void {
    this.openState[id] = !this.openState[id];
  }
}
