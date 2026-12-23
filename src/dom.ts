import { allRules, type ScannableElement, type Severity, type AntiPatternClass } from './rules.js';

/**
 * Live-DOM adapter: lets the runtime-capable rules scan the rendered DOM of
 * any page — framework-agnostic, because at runtime React/Vue/Angular/vanilla
 * all produce plain DOM.
 *
 * Notes vs. static scanning:
 *  - Angular bindings are compiled away at runtime, so hasBinding() is always
 *    false and the Class IV (ngSubmit) heuristic does not apply here.
 *  - Values seen here are the *resolved* attribute values — runtime scanning
 *    can therefore catch issues static analysis cannot, and vice versa.
 */
export class DomElementInfo implements ScannableElement {
  readonly events: ReadonlySet<string> = new Set<string>();
  /** Spreads never survive rendering — the live DOM is fully known. */
  readonly spread = false;
  /** Rendered text is fully known at runtime. */
  readonly dynamicText = false;

  constructor(readonly element: Element) {}

  get tag(): string {
    return this.element.tagName.toLowerCase();
  }

  get children(): DomElementInfo[] {
    return Array.from(this.element.children).map((c) => new DomElementInfo(c));
  }

  has(name: string): boolean {
    return this.element.hasAttribute(name);
  }

  /** At runtime attribute presence is fully known — no spreads survive rendering. */
  mayHave(name: string): boolean {
    return this.has(name);
  }

  hasBinding(_name: string): boolean {
    return false;
  }

  staticValue(name: string): string | undefined {
    return this.element.getAttribute(name) ?? undefined;
  }

  rawValue(name: string): string | undefined {
    return this.element.getAttribute(name) ?? undefined;
  }

  text(): string {
    return this.element.textContent ?? '';
  }

  attributeNames(): Iterable<string> {
    return this.element.getAttributeNames().map((n) => n.toLowerCase());
  }

  *ancestors(): Generator<DomElementInfo> {
    let cur = this.element.parentElement;
    while (cur) {
      yield new DomElementInfo(cur);
      cur = cur.parentElement;
    }
  }

  *descendants(): Generator<DomElementInfo> {
    for (const d of Array.from(this.element.querySelectorAll('*'))) {
      yield new DomElementInfo(d);
    }
  }
}

/**
 * Component-library fingerprints: identify the *likely upstream origin* of a
 * finding from tag names and class prefixes. This is a heuristic candidate
 * for manual confirmation, not proof of package-level provenance.
 */
const LIBRARY_FINGERPRINTS: { pattern: RegExp; library: string }[] = [
  { pattern: /^(p-|ui-)/, library: 'PrimeNG / PrimeFaces' },
  { pattern: /^(mat-|cdk-)/, library: 'Angular Material / CDK' },
  { pattern: /^ql-/, library: 'Quill' },
  { pattern: /^vjs-/, library: 'Video.js' },
  { pattern: /^usa-/, library: 'USWDS (U.S. Web Design System)' },
  { pattern: /^ant-/, library: 'Ant Design / NG-ZORRO' },
  { pattern: /^Mui/, library: 'MUI (Material UI)' },
  { pattern: /^chakra-/, library: 'Chakra UI' },
  { pattern: /^el-/, library: 'Element Plus' },
  { pattern: /^v-(btn|list|menu|select|chip|card)/, library: 'Vuetify' },
  { pattern: /^(bs-|ngb-)/, library: 'ng-bootstrap / ngx-bootstrap' },
  { pattern: /^dx-/, library: 'DevExtreme' },
  { pattern: /^k-/, library: 'Kendo UI' },
  { pattern: /^ion-/, library: 'Ionic' },
  { pattern: /^ag-/, library: 'AG Grid' },
  { pattern: /^(bx--|cds-)/, library: 'Carbon Design System (IBM)' },
  { pattern: /^slds-/, library: 'Salesforce Lightning Design System' },
  { pattern: /^clr-/, library: 'Clarity (VMware)' },
  { pattern: /^nb-/, library: 'Nebular' },
  { pattern: /^tui-/, library: 'Taiga UI' },
  { pattern: /^fui-/, library: 'Fluent UI (Microsoft)' },
  { pattern: /^mantine-/, library: 'Mantine' },
  { pattern: /^tox-/, library: 'TinyMCE' },
  { pattern: /^(ck-|cke_)/, library: 'CKEditor' },
  { pattern: /^fc-/, library: 'FullCalendar' },
  { pattern: /^swiper-/, library: 'Swiper' },
  { pattern: /^select2-/, library: 'Select2' },
  { pattern: /^choices(__|$)/, library: 'Choices.js' },
  { pattern: /^leaflet-/, library: 'Leaflet' },
  { pattern: /^highcharts-/, library: 'Highcharts' },
  { pattern: /^react-select__/, library: 'React Select' },
];

/**
 * Some libraries mark their DOM via data-* attributes rather than class
 * prefixes (headless / unstyled component libraries especially). Matched
 * against attribute *names*.
 */
const ATTRIBUTE_FINGERPRINTS: { pattern: RegExp; library: string }[] = [
  { pattern: /^data-bs-/, library: 'Bootstrap 5' },
  { pattern: /^data-radix-/, library: 'Radix UI' },
  { pattern: /^data-headlessui-/, library: 'Headless UI' },
  { pattern: /^data-reach-/, library: 'Reach UI' },
  { pattern: /^data-slate-/, library: 'Slate' },
];

function fingerprintOf(el: Element): string | null {
  const tokens = [el.tagName.toLowerCase(), ...Array.from(el.classList)];
  for (const token of tokens) {
    for (const { pattern, library } of LIBRARY_FINGERPRINTS) {
      if (pattern.test(token)) return library;
    }
  }
  for (const name of el.getAttributeNames()) {
    for (const { pattern, library } of ATTRIBUTE_FINGERPRINTS) {
      if (pattern.test(name)) return library;
    }
  }
  return null;
}

function likelyOrigin(el: Element): string | null {
  let cur: Element | null = el;
  while (cur) {
    const hit = fingerprintOf(cur);
    if (hit) return hit;
    cur = cur.parentElement;
  }
  return null;
}

function shortSelector(el: Element): string {
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && parts.length < 4 && cur.tagName.toLowerCase() !== 'html') {
    let part = cur.tagName.toLowerCase();
    if (cur.id) {
      parts.unshift(`${part}#${cur.id}`);
      break;
    }
    const cls = Array.from(cur.classList).slice(0, 2).join('.');
    if (cls) part += `.${cls}`;
    parts.unshift(part);
    cur = cur.parentElement;
  }
  return parts.join(' > ');
}

export interface DomFinding {
  ruleId: string;
  cls: AntiPatternClass;
  severity: Severity;
  message: string;
  selector: string;
  /** Likely upstream component library, when identifiable. */
  origin: string | null;
  element: Element;
}

export function scanDom(root: Document | Element = document): DomFinding[] {
  const findings: DomFinding[] = [];
  const scope = root instanceof Document ? root.documentElement : root;
  const elements = [scope, ...Array.from(scope.querySelectorAll('*'))];
  for (const element of elements) {
    const adapted = new DomElementInfo(element);
    for (const rule of allRules) {
      const result = rule.check(adapted);
      if (!result) continue;
      findings.push({
        ruleId: rule.id,
        cls: rule.cls,
        severity: result.severity ?? rule.defaultSeverity,
        message: result.message,
        selector: shortSelector(element),
        origin: likelyOrigin(element),
        element,
      });
    }
  }
  return findings;
}
