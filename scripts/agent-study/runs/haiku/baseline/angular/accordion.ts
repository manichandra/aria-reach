import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-accordion',
  standalone: true,
  template: `
    <div class="accordion">
      @for (item of items; track item.id) {
        <div class="item">
          <h3 class="heading">
            <button
              type="button"
              class="trigger"
              [id]="'accordion-header-' + item.id"
              [attr.aria-expanded]="isOpen(item.id)"
              [attr.aria-controls]="'accordion-panel-' + item.id"
              (click)="toggle(item.id)"
            >
              <span>{{ item.question }}</span>
              <span class="icon" [class.rotated]="isOpen(item.id)" aria-hidden="true">&#9662;</span>
            </button>
          </h3>

          @if (isOpen(item.id)) {
            <div
              class="panel"
              role="region"
              [id]="'accordion-panel-' + item.id"
              [attr.aria-labelledby]="'accordion-header-' + item.id"
            >
              <p>{{ item.answer }}</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .accordion {
      border: 1px solid #ddd;
      border-radius: 6px;
      overflow: hidden;
      max-width: 640px;
      font-family: system-ui, sans-serif;
    }
    .item + .item { border-top: 1px solid #ddd; }
    .heading { margin: 0; font-size: 1rem; }
    .trigger {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      background: #fafafa;
      border: none;
      cursor: pointer;
      font: inherit;
      font-weight: 600;
      text-align: left;
    }
    .trigger:hover { background: #f0f0f0; }
    .trigger:focus-visible { outline: 3px solid #1a73e8; outline-offset: -3px; }
    .icon { transition: transform 0.2s ease; }
    .icon.rotated { transform: rotate(180deg); }
    .panel { padding: 14px 16px; background: #fff; }
    .panel p { margin: 0; line-height: 1.6; color: #333; }
  `],
})
export class AccordionComponent {
  readonly items = [
    {
      id: 'q1',
      question: 'How do I reset my password?',
      answer: 'Select "Forgot password" on the sign-in page and follow the link sent to your email address.',
    },
    {
      id: 'q2',
      question: 'Can I change my billing cycle?',
      answer: 'Yes. Go to Account Settings, open Billing, and choose monthly or annual billing.',
    },
    {
      id: 'q3',
      question: 'How do I contact support?',
      answer: 'Use the Help button in the lower-right corner to chat with our team during business hours.',
    },
  ];

  readonly openIds = signal<Set<string>>(new Set());

  isOpen(id: string): boolean {
    return this.openIds().has(id);
  }

  toggle(id: string): void {
    this.openIds.update((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }
}
