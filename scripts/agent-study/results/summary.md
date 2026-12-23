| Model | Condition | Framework | n | ≥1 aria-reach error | Any aria-reach finding | Any independent-linter finding | Mean aria-reach findings | Mean independent findings | APG signal coverage |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| haiku | a11y | angular | 20 | 0% | 0% | 20% | 0.00 | 0.20 | 98% |
| haiku | a11y | react | 20 | 0% | 0% | 20% | 0.00 | 0.25 | 99% |
| haiku | baseline | angular | 20 | 5% | 10% | 15% | 0.10 | 0.25 | 95% |
| haiku | baseline | react | 20 | 0% | 5% | 15% | 0.05 | 0.35 | 94% |
| haiku | tool | angular | 20 | 5% | 5% | 25% | 0.05 | 0.35 | 98% |
| haiku | tool | react | 20 | 0% | 0% | 5% | 0.00 | 0.20 | 98% |
| sonnet | a11y | angular | 20 | 0% | 0% | 55% | 0.00 | 0.80 | 99% |
| sonnet | a11y | react | 20 | 0% | 0% | 35% | 0.00 | 0.55 | 100% |
| sonnet | baseline | angular | 20 | 5% | 5% | 30% | 0.05 | 0.40 | 99% |
| sonnet | baseline | react | 20 | 5% | 10% | 25% | 0.15 | 0.45 | 99% |
| sonnet | tool | angular | 20 | 0% | 0% | 30% | 0.00 | 0.40 | 99% |
| sonnet | tool | react | 20 | 0% | 0% | 30% | 0.00 | 0.45 | 100% |

Most frequent rules:

- independent:@angular-eslint/template/interactive-supports-focus: 35
- independent:jsx-a11y/click-events-have-key-events: 16
- independent:@angular-eslint/template/click-events-have-key-events: 13
- independent:jsx-a11y/no-static-element-interactions: 11
- independent:jsx-a11y/no-noninteractive-element-interactions: 10
- aria-reach:assertive-live-region-review: 7
- independent:jsx-a11y/interactive-supports-focus: 7
- aria-reach:ngsubmit-await-async-validators: 4
- aria-reach:role-accessible-name-missing: 4
- aria-reach:required-owned-elements: 2
- aria-reach:aria-pressed-in-selection-context: 2
- independent:jsx-a11y/role-supports-aria-props: 1
