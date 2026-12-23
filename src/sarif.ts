import { isAbsolute, relative, sep } from 'node:path';
import type { Finding } from './scanner.js';
import { allRules, type AntiPatternClass, type Rule, type Severity } from './rules.js';

const INFORMATION_URI = 'https://github.com/manichandra/aria-reach';

const CLASS_NAMES: Record<AntiPatternClass, string> = {
  I: 'Decorative Noise Injection',
  II: 'Live Region Urgency Miscalibration',
  III: 'Widget Role Contract Violations',
  IV: 'Async State Desynchronization',
};

/** One-line rule summaries for SARIF consumers (code scanning UIs, IDEs). */
export const RULE_SUMMARIES: Record<string, string> = {
  'decorative-separator-aria-hidden':
    'Decorative separator glyph is exposed to assistive technology; add aria-hidden="true".',
  'svg-decorative-aria-hidden':
    'Inline SVG has neither aria-hidden="true" nor an accessible name.',
  'assertive-live-region-review':
    'Assertive live region or role="alert" interrupts screen readers; confirm the urgency is intended.',
  'listbox-missing-options':
    'Element with role="listbox" does not contain role="option" children.',
  'option-missing-aria-selected':
    'Element with role="option" does not expose aria-selected.',
  'aria-pressed-in-selection-context':
    'aria-pressed is used inside a selection widget where aria-selected is expected.',
  'haspopup-missing-aria-expanded':
    'Popup trigger with aria-haspopup does not expose aria-expanded.',
  'ngsubmit-await-async-validators':
    '(ngSubmit) can fire while async validators are still pending.',
  'required-aria-state':
    'Widget role is missing a state WAI-ARIA 1.2 requires (for example aria-checked or aria-expanded).',
  'tab-missing-aria-selected': 'role="tab" does not expose aria-selected, so the active tab is not announced.',
  'required-owned-elements':
    'Container role (tablist, menu, tree, radiogroup) has none of the child roles it requires.',
  'role-accessible-name-missing':
    'Role that requires an accessible name (dialog, img, listbox, slider, ...) has none.',
  'control-name-missing': 'Button or link has no accessible name (for example an icon-only button).',
  'aria-hidden-focusable': 'aria-hidden="true" hides content that keyboard users can still focus.',
  'invalid-aria-attribute': 'Attribute starts with aria- but is not a WAI-ARIA attribute (often a typo).',
  'invalid-role': 'role value is not a WAI-ARIA role and is ignored.',
};

type SarifLevel = 'error' | 'warning' | 'note';
const LEVEL: Record<Severity, SarifLevel> = { error: 'error', warning: 'warning', info: 'note' };

function artifactUri(file: string): string {
  const path = isAbsolute(file) ? relative(process.cwd(), file) : file;
  return path.split(sep).map(encodeURIComponent).join('/');
}

function describeRule(rule: Rule) {
  return {
    id: rule.id,
    name: rule.id,
    shortDescription: { text: RULE_SUMMARIES[rule.id] ?? rule.id },
    fullDescription: {
      text: `Class ${rule.cls}: ${CLASS_NAMES[rule.cls]}. ${RULE_SUMMARIES[rule.id] ?? ''}`.trim(),
    },
    helpUri: `${INFORMATION_URI}#rules`,
    defaultConfiguration: { level: LEVEL[rule.defaultSeverity] },
    properties: {
      tags: ['accessibility', 'a11y', 'aria', `class-${rule.cls}`],
      antiPatternClass: rule.cls,
    },
  };
}

/** Render findings as a SARIF 2.1.0 log (GitHub code scanning, VS Code SARIF Viewer, etc.). */
export function toSarif(findings: Finding[], version: string, rules: Rule[] = allRules): object {
  const index = new Map(rules.map((rule, i) => [rule.id, i]));
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'aria-reach',
            version,
            semanticVersion: version,
            informationUri: INFORMATION_URI,
            rules: rules.map(describeRule),
          },
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId,
          ...(index.has(f.ruleId) ? { ruleIndex: index.get(f.ruleId) } : {}),
          level: LEVEL[f.severity],
          message: { text: f.message },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: artifactUri(f.file), uriBaseId: '%SRCROOT%' },
                region: { startLine: Math.max(1, f.line), startColumn: Math.max(1, f.col) },
              },
            },
          ],
          properties: { antiPatternClass: f.cls },
        })),
        columnKind: 'unicodeCodePoints',
      },
    ],
  };
}

export function formatSarif(findings: Finding[], version: string): string {
  return `${JSON.stringify(toSarif(findings, version), null, 2)}\n`;
}
