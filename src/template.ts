import { parse, parseFragment } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type P5Node = DefaultTreeAdapterMap['node'];
type P5Element = DefaultTreeAdapterMap['element'];

export type AttrKind = 'static' | 'binding' | 'event' | 'structural';

export interface AttrInfo {
  /** Raw attribute name as written, e.g. `[attr.aria-hidden]` */
  raw: string;
  /** Normalized lowercase name, e.g. `aria-hidden` */
  name: string;
  kind: AttrKind;
  value: string;
}

/**
 * Marker wrapped around attribute values that were written as framework
 * expressions (Svelte `attr={expr}`), so they count as bindings — present but
 * statically unknowable — after passing through the HTML parser.
 */
export const EXPR_MARKER = '⁢';

/**
 * Normalize an attribute name, unwrapping template binding syntax.
 * Angular: `[attr.aria-hidden]` / `[aria-label]` / `attr.aria-live` -> binding,
 *          `(ngSubmit)` -> event, `*ngFor` -> structural.
 * Vue:     `:aria-selected` / `v-bind:aria-selected` -> binding,
 *          `@submit` / `v-on:submit` -> event (modifiers stripped),
 *          other `v-*` directives / `#slot` -> structural.
 * Svelte:  `on:click` -> event (modifiers stripped), `bind:value` -> binding,
 *          `class:x` / `use:x` / `transition:x` etc. -> structural.
 */
export function normalizeAttrName(raw: string): { name: string; kind: AttrKind } {
  let n = raw.toLowerCase();
  // Angular
  if (n.startsWith('(') && n.endsWith(')')) {
    return { name: n.slice(1, -1), kind: 'event' };
  }
  if (n.startsWith('*')) {
    return { name: n, kind: 'structural' };
  }
  // Vue
  if (n.startsWith('@')) {
    return { name: n.slice(1).split('.')[0], kind: 'event' };
  }
  if (n.startsWith('v-on:')) {
    return { name: n.slice(5).split('.')[0], kind: 'event' };
  }
  if (n.startsWith(':') || n.startsWith('v-bind:')) {
    const inner = n.startsWith(':') ? n.slice(1) : n.slice(7);
    // dynamic argument `:[name]` — attribute name unknowable
    if (inner.startsWith('[')) return { name: n, kind: 'structural' };
    return { name: inner.split('.')[0], kind: 'binding' };
  }
  if (n.startsWith('v-') || n.startsWith('#')) {
    return { name: n, kind: 'structural' };
  }
  // Svelte
  if (n.startsWith('on:')) {
    return { name: n.slice(3).split('|')[0], kind: 'event' };
  }
  if (n.startsWith('bind:')) {
    return { name: n.slice(5), kind: 'binding' };
  }
  if (/^(class|use|transition|in|out|animate|let|style):/.test(n)) {
    return { name: n, kind: 'structural' };
  }
  // Angular property binding / attr. prefix
  let kind: AttrKind = 'static';
  if (n.startsWith('[') && n.endsWith(']')) {
    kind = 'binding';
    n = n.slice(1, -1);
  }
  if (n.startsWith('attr.')) {
    n = n.slice(5);
  }
  return { name: n, kind };
}

export class ElementInfo {
  tag: string;
  attrs = new Map<string, AttrInfo[]>();
  events = new Set<string>();
  parent: ElementInfo | null;
  children: ElementInfo[] = [];
  line: number;
  col: number;
  /**
   * True when the element receives a spread of unknowable attributes
   * (JSX `{...props}`, Svelte `{...rest}`) — any attribute *may* be present.
   */
  spread = false;
  private ownText: string[] = [];

  constructor(tag: string, parent: ElementInfo | null, line: number, col: number) {
    this.tag = tag;
    this.parent = parent;
    this.line = line;
    this.col = col;
  }

  addAttr(raw: string, value: string): void {
    // Vue `v-bind="obj"` (no argument) spreads an object of attributes.
    if (raw.toLowerCase() === 'v-bind') {
      this.spread = true;
      return;
    }
    const { name, kind } = normalizeAttrName(raw);
    // A value carrying the expression marker was a framework expression
    // (`attr={expr}`): present, but statically unknowable — a binding.
    const resolvedKind = kind === 'static' && value.includes(EXPR_MARKER) ? 'binding' : kind;
    this.addResolved(raw, name, resolvedKind, value);
  }

  /** Add an attribute whose kind was already resolved by a framework adapter (JSX). */
  addResolved(raw: string, name: string, kind: AttrKind, value: string): void {
    if (kind === 'event') {
      this.events.add(name);
      return;
    }
    const info: AttrInfo = { raw, name, kind, value };
    const list = this.attrs.get(name);
    if (list) list.push(info);
    else this.attrs.set(name, [info]);
  }

  /** Set by framework adapters when a child expression may render text. */
  dynamicText = false;

  attributeNames(): Iterable<string> {
    return this.attrs.keys();
  }

  addText(text: string): void {
    this.ownText.push(text);
  }

  /** True if the attribute is present, statically or as a binding. */
  has(name: string): boolean {
    return this.attrs.has(name.toLowerCase());
  }

  /**
   * True if the attribute is — or may be — present. Differs from has() only
   * for spread elements, where any attribute may arrive at runtime. Use for
   * suppression-direction checks ("already handled, don't flag"), never for
   * trigger-direction checks.
   */
  mayHave(name: string): boolean {
    return this.spread || this.has(name);
  }

  /** True if the attribute is present only as a binding (value unknowable statically). */
  hasBinding(name: string): boolean {
    const list = this.attrs.get(name.toLowerCase());
    return !!list && list.some((a) => a.kind === 'binding');
  }

  /** Static (literal) value of the attribute, if one was written. */
  staticValue(name: string): string | undefined {
    const list = this.attrs.get(name.toLowerCase());
    return list?.find((a) => a.kind === 'static')?.value;
  }

  /** Value as written — static literal or binding expression — if present. */
  rawValue(name: string): string | undefined {
    return this.attrs.get(name.toLowerCase())?.[0]?.value.replace(EXPR_MARKER, '');
  }

  /** Concatenated text content of this element and its descendants. */
  text(): string {
    let out = this.ownText.join('');
    for (const child of this.children) out += child.text();
    return out;
  }

  *ancestors(): Generator<ElementInfo> {
    let cur = this.parent;
    while (cur) {
      yield cur;
      cur = cur.parent;
    }
  }

  *descendants(): Generator<ElementInfo> {
    for (const child of this.children) {
      yield child;
      yield* child.descendants();
    }
  }
}

function isElement(node: P5Node): node is P5Element {
  return 'tagName' in node;
}

/**
 * Parse an HTML document or Angular component template into a flat,
 * document-ordered list of ElementInfo nodes with parent/child links.
 */
export function parseTemplate(source: string): ElementInfo[] {
  const looksLikeDocument = /<\s*(!doctype|html|head|body)[\s>]/i.test(source);
  const root = looksLikeDocument
    ? parse(source, { sourceCodeLocationInfo: true })
    : parseFragment(source, { sourceCodeLocationInfo: true });

  const all: ElementInfo[] = [];

  // parse5's own startLine/startCol drift on some inputs; its offsets do not.
  const lineStarts = [0];
  for (let i = source.indexOf('\n'); i !== -1; i = source.indexOf('\n', i + 1)) lineStarts.push(i + 1);
  const position = (offset: number): { line: number; col: number } => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, col: offset - lineStarts[lo] + 1 };
  };

  const visit = (node: P5Node, parent: ElementInfo | null): void => {
    if (isElement(node)) {
      const loc = node.sourceCodeLocation;
      // The HTML parser lower-cases tag names, so a Vue/Svelte component such
      // as <Button> would read as a native <button>. Recover the source case:
      // a capitalized tag in a fragment is a component, not an HTML element.
      let tag = node.tagName.toLowerCase();
      const start = loc?.startOffset;
      if (!looksLikeDocument && start !== undefined && /[A-Z]/.test(source.charAt(start + 1))) {
        const written = source.slice(start + 1, start + 1 + node.tagName.length);
        const kebab = written.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        tag = kebab.includes('-') ? kebab : `${kebab}-cmp`;
      }
      const at = start === undefined ? { line: 0, col: 0 } : position(start);
      const el = new ElementInfo(tag, parent, at.line, at.col);
      for (const attr of node.attrs) el.addAttr(attr.name, attr.value);
      if (parent) parent.children.push(el);
      all.push(el);
      for (const child of node.childNodes) visit(child, el);
      // <template> children live on a separate content fragment
      const content = (node as { content?: { childNodes: P5Node[] } }).content;
      if (content) for (const child of content.childNodes) visit(child, el);
      return;
    }
    if (node.nodeName === '#text' && parent) {
      parent.addText((node as { value: string }).value);
      return;
    }
    if ('childNodes' in node) {
      for (const child of node.childNodes) visit(child, parent);
    }
  };

  visit(root as P5Node, null);
  return all;
}
