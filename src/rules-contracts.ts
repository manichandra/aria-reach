/**
 * WAI-ARIA 1.2 contract rules (v0.3): required states, required owned
 * elements, accessible names, hidden focusable content, and invalid
 * attribute/role names. Every rule is conservative: when static analysis
 * cannot see the whole picture (bindings, spreads, projected content,
 * opaque child components) it stays silent rather than guess.
 */
import type { Rule, ScannableElement } from './rules.js';

const role = (el: ScannableElement): string =>
  (el.staticValue('role') ?? '').trim().toLowerCase().split(/\s+/)[0] ?? '';

/** HTML elements whose content is known. Any other tag is a component or custom element. */
const HTML_TAGS = new Set(
  (
    'a abbr address area article aside audio b bdi bdo blockquote br button canvas caption cite code col colgroup ' +
    'data datalist dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 ' +
    'header hgroup hr i iframe img input ins kbd label legend li main map mark menu meter nav noscript object ol ' +
    'optgroup option output p picture pre progress q rp rt ruby s samp search section select small source span ' +
    'strong sub summary sup table tbody td template textarea tfoot th thead time tr track u ul var video wbr ' +
    'svg g path circle rect line polyline polygon ellipse use defs symbol title desc text tspan mask clippath ' +
    'lineargradient radialgradient stop pattern image foreignobject'
  ).split(' '),
);

/** Content we cannot see statically: projection slots, templates, and components. */
function isOpaque(el: ScannableElement): boolean {
  if (el.tag === 'ng-content' || el.tag === 'slot' || el.tag === 'ng-container' || el.tag === 'ng-template') return true;
  return !HTML_TAGS.has(el.tag);
}

const NAME_ATTRS = ['aria-label', 'aria-labelledby', 'title'];

/** Attributes that cannot change an element's content or name. */
const PLAIN_ATTRS = new Set(
  (
    'class id type style tabindex title href target rel disabled value name role hidden form formaction autofocus ' +
    'download key ref slot part lang dir draggable for accesskey contenteditable spellcheck translate inert ' +
    'routerlink routerlinkactive queryparams fragment ngclass ngstyle src alt width height loading'
  ).split(' '),
);

/**
 * An attribute that is not plain HTML/ARIA/data-* on an Angular element is
 * usually a directive input (for example <button nz-modal-close> or
 * [pBind]="..."), and directives can render content or set the name.
 */
function hasDirectiveLikeAttr(el: ScannableElement): boolean {
  for (const name of el.attributeNames()) {
    if (name.startsWith('aria-') || name.startsWith('data-') || PLAIN_ATTRS.has(name)) continue;
    if (/^(class|style|attr)\.|[:*#@]|^v-/.test(name)) continue;
    return true;
  }
  return false;
}
const hasAuthorName = (el: ScannableElement): boolean => NAME_ATTRS.some((a) => el.mayHave(a));

/** Text-setting bindings that give an element content we cannot see. */
const CONTENT_BINDINGS = ['innerhtml', 'innertext', 'textcontent', 'v-text', 'v-html', 'dangerouslysetinnerhtml', 'children'];

// ---------------------------------------------------------------- required states

/** WAI-ARIA 1.2 required states and properties, by role. */
const REQUIRED_STATES: Record<string, string[]> = {
  checkbox: ['aria-checked'],
  radio: ['aria-checked'],
  switch: ['aria-checked'],
  menuitemcheckbox: ['aria-checked'],
  menuitemradio: ['aria-checked'],
  combobox: ['aria-expanded'],
  slider: ['aria-valuenow'],
  scrollbar: ['aria-valuenow'],
};

/** Native elements whose own state satisfies the ARIA requirement. */
function hasNativeState(el: ScannableElement, r: string): boolean {
  const type = (el.staticValue('type') ?? '').toLowerCase();
  if (el.tag === 'input' && (type === 'checkbox' || type === 'radio')) return ['checkbox', 'radio', 'switch', 'menuitemcheckbox', 'menuitemradio'].includes(r);
  if (el.tag === 'input' && type === 'range') return r === 'slider';
  if (el.tag === 'select') return r === 'combobox';
  return false;
}

const requiredState: Rule = {
  id: 'required-aria-state',
  cls: 'III',
  defaultSeverity: 'error',
  check(el) {
    const r = role(el);
    const required = REQUIRED_STATES[r];
    if (!required || el.spread || isOpaque(el) || hasNativeState(el, r)) return null;
    const missing = required.filter((a) => !el.mayHave(a));
    if (missing.length === 0) return null;
    return {
      message:
        `role="${r}" requires ${missing.join(', ')} (WAI-ARIA 1.2 required state). Without it, screen readers cannot ` +
        `announce the widget's current state (WCAG SC 4.1.2; Class III — Widget Role Contract Violation).`,
    };
  },
};

// ---------------------------------------------------------------- tabs

const tabMissingSelected: Rule = {
  id: 'tab-missing-aria-selected',
  cls: 'III',
  defaultSeverity: 'warning',
  check(el) {
    if (role(el) !== 'tab' || el.spread || isOpaque(el) || el.mayHave('aria-selected')) return null;
    return {
      message:
        `role="tab" without aria-selected: screen readers cannot tell which tab is active. Set aria-selected="true" on ` +
        `the active tab and "false" on the others (WAI-ARIA APG Tabs; WCAG SC 4.1.2; Class III).`,
    };
  },
};

// ---------------------------------------------------------------- required owned elements

/** Container roles and the owned roles WAI-ARIA 1.2 requires inside them. */
const REQUIRED_OWNED: Record<string, string[]> = {
  tablist: ['tab'],
  menu: ['menuitem', 'menuitemcheckbox', 'menuitemradio', 'group'],
  menubar: ['menuitem', 'menuitemcheckbox', 'menuitemradio', 'group'],
  tree: ['treeitem', 'group'],
  radiogroup: ['radio'],
  grid: ['row', 'rowgroup'],
  treegrid: ['row', 'rowgroup'],
};

function ownsRequired(el: ScannableElement, wanted: string[]): boolean | 'unknown' {
  if (el.dynamicText) return 'unknown'; // children rendered from an expression
  for (const d of el.descendants()) {
    if (d.dynamicText) return 'unknown';
    if (wanted.includes(role(d))) return true;
    if (wanted.includes('row') && (d.tag === 'tr' || d.tag === 'thead' || d.tag === 'tbody')) return true;
    if (wanted.includes('radio') && d.tag === 'input' && (d.staticValue('type') ?? '').toLowerCase() === 'radio') return true;
    if (d.hasBinding('role') || (!d.has('role') && d.mayHave('role')) || isOpaque(d)) return 'unknown';
  }
  return false;
}

const requiredOwned: Rule = {
  id: 'required-owned-elements',
  cls: 'III',
  defaultSeverity: 'error',
  check(el) {
    const r = role(el);
    const wanted = REQUIRED_OWNED[r];
    if (!wanted || el.spread || isOpaque(el)) return null; // role passed to a component: its children are unknowable
    if (ownsRequired(el, wanted) !== false) return null;
    return {
      message:
        `role="${r}" has no descendant with role ${wanted.filter((w) => w !== 'group').map((w) => `"${w}"`).join(' or ')}. ` +
        `Assistive technology exposes an empty ${r} that cannot be navigated (WAI-ARIA 1.2 required owned elements; ` +
        `WCAG SC 1.3.1, 4.1.2; Class III — Widget Role Contract Violation).`,
    };
  },
};

// ---------------------------------------------------------------- accessible names

/** Roles for which WAI-ARIA 1.2 requires an author-provided accessible name. */
const NAME_REQUIRED = new Set([
  'dialog', 'alertdialog', 'img', 'progressbar', 'meter', 'slider', 'tree', 'treegrid', 'grid', 'listbox',
]);

const roleNameMissing: Rule = {
  id: 'role-accessible-name-missing',
  cls: 'III',
  defaultSeverity: 'warning',
  check(el) {
    const r = role(el);
    if (!NAME_REQUIRED.has(r) || el.spread || isOpaque(el) || hasAuthorName(el)) return null;
    if (r === 'img') {
      if (el.tag === 'img' && el.mayHave('alt')) return null;
      for (const d of el.descendants()) if (d.tag === 'title') return null;
    }
    if (el.tag === 'input' || el.tag === 'select' || el.tag === 'progress' || el.tag === 'meter') return null; // <label for> may name it
    return {
      message:
        `role="${r}" requires an accessible name, but none is set. Add aria-label or aria-labelledby ` +
        `(WAI-ARIA 1.2 name required; WCAG SC 4.1.2; Class III — Widget Role Contract Violation).`,
    };
  },
};

function hiddenFromAT(el: ScannableElement): boolean {
  return (el.staticValue('aria-hidden') ?? '').toLowerCase() === 'true' || el.has('hidden');
}

/** Could this subtree supply an accessible name we cannot see, or does it contain visible text? */
function mayProvideName(el: ScannableElement): boolean {
  if (hiddenFromAT(el)) return false;
  if (el.dynamicText) return true;
  if (CONTENT_BINDINGS.some((b) => el.has(b))) return true;
  if (isOpaque(el)) return true;
  if (el.tag === 'img') return el.mayHave('alt') || el.mayHave('aria-label') || el.mayHave('aria-labelledby');
  if (el.tag === 'svg') {
    if (hasAuthorName(el)) return true;
    for (const d of el.descendants()) if (d.tag === 'title') return true;
    return false;
  }
  if (el.mayHave('aria-label') || el.mayHave('aria-labelledby')) return true;
  return false;
}

function hasAccessibleContent(el: ScannableElement): boolean {
  if (el.dynamicText || CONTENT_BINDINGS.some((b) => el.has(b))) return true;
  // Text owned directly by this element. Children's text is checked per child,
  // so text inside aria-hidden children does not count.
  const nonWs = (t: string): number => t.replace(/\s+/g, '').length;
  let childText = '';
  for (const c of el.children) childText += c.text();
  if (nonWs(el.text()) > nonWs(childText)) return true;
  for (const c of el.children) {
    if (hiddenFromAT(c)) continue;
    if (mayProvideName(c)) return true;
    if (c.tag !== 'svg' && c.tag !== 'img' && hasAccessibleContent(c)) return true;
  }
  return false;
}

const controlNameMissing: Rule = {
  id: 'control-name-missing',
  cls: 'III',
  defaultSeverity: 'error',
  check(el) {
    const isButton = el.tag === 'button' || role(el) === 'button';
    const isLink = el.tag === 'a' && (el.mayHave('href') || el.mayHave('routerlink')) && !el.has('role');
    if (!isButton && !isLink) return null;
    if (el.spread || isOpaque(el) || hasAuthorName(el) || hiddenFromAT(el)) return null;
    if (el.tag === 'input' || hasDirectiveLikeAttr(el)) return null;
    if (hasAccessibleContent(el)) return null;
    const kind = isLink ? 'Link' : 'Button';
    return {
      message:
        `${kind} has no accessible name: its only content is hidden or non-text (for example an icon). Screen readers ` +
        `announce just "${kind.toLowerCase()}". Add aria-label, or visually hidden text (WCAG SC 4.1.2, 2.4.4; ` +
        `Class III — Widget Role Contract Violation).`,
    };
  },
};

// ---------------------------------------------------------------- hidden focusable content

function isFocusable(el: ScannableElement): boolean {
  const tabindex = el.staticValue('tabindex');
  if (tabindex !== undefined && tabindex.trim().startsWith('-')) return false;
  if (el.hasBinding('tabindex')) return false; // may be -1
  if (el.mayHave('disabled')) return false;
  if (tabindex !== undefined) return true;
  if (el.tag === 'a') return el.mayHave('href') || el.mayHave('routerlink');
  if (el.tag === 'input') return (el.staticValue('type') ?? '').toLowerCase() !== 'hidden';
  return ['button', 'select', 'textarea'].includes(el.tag);
}

const ariaHiddenFocusable: Rule = {
  id: 'aria-hidden-focusable',
  cls: 'I',
  defaultSeverity: 'error',
  check(el) {
    if ((el.staticValue('aria-hidden') ?? '').toLowerCase() !== 'true') return null;
    if (el.mayHave('inert')) return null;
    let target: ScannableElement | undefined;
    if (isFocusable(el)) target = el;
    else for (const d of el.descendants()) if (isFocusable(d)) { target = d; break; }
    if (!target) return null;
    return {
      message:
        `aria-hidden="true" ${target === el ? 'is set on' : 'contains'} a focusable <${target.tag}>. Keyboard users can ` +
        `still reach it, but screen readers announce nothing. Remove aria-hidden, or make the content unfocusable ` +
        `(tabindex="-1" or inert) (WCAG SC 4.1.2; inverse of Class I — over-hiding).`,
    };
  },
};

// ---------------------------------------------------------------- invalid names

const ARIA_ATTRIBUTES = new Set(
  (
    'activedescendant atomic autocomplete braillelabel brailleroledescription busy checked colcount colindex ' +
    'colindextext colspan controls current describedby description details disabled dropeffect errormessage ' +
    'expanded flowto grabbed haspopup hidden invalid keyshortcuts label labelledby level live modal multiline ' +
    'multiselectable orientation owns placeholder posinset pressed readonly relevant required roledescription ' +
    'rowcount rowindex rowindextext rowspan selected setsize sort valuemax valuemin valuenow valuetext actions'
  )
    .split(' ')
    .map((a) => `aria-${a}`),
);

const TYPO_HINTS: Record<string, string> = {
  'aria-labeledby': 'aria-labelledby',
  'aria-describeby': 'aria-describedby',
  'aria-role': 'role',
  'aria-labelled-by': 'aria-labelledby',
  'aria-described-by': 'aria-describedby',
};

const invalidAriaAttribute: Rule = {
  id: 'invalid-aria-attribute',
  cls: 'III',
  defaultSeverity: 'error',
  check(el) {
    for (const name of el.attributeNames()) {
      if (!name.startsWith('aria-') || !/^aria-[a-z]+$/.test(name)) continue;
      if (ARIA_ATTRIBUTES.has(name)) continue;
      const hint = TYPO_HINTS[name];
      return {
        message:
          `"${name}" is not a WAI-ARIA attribute, so browsers and assistive technology ignore it.` +
          `${hint ? ` Did you mean "${hint}"?` : ''} (WAI-ARIA 1.2; WCAG SC 4.1.2; Class III).`,
      };
    }
    return null;
  },
};

const ARIA_ROLES = new Set(
  (
    'alert alertdialog application article banner blockquote button caption cell checkbox code columnheader ' +
    'combobox comment complementary contentinfo definition deletion dialog directory document emphasis feed ' +
    'figure form generic grid gridcell group heading image img insertion link list listbox listitem log main mark ' +
    'marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph ' +
    'presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator ' +
    'slider spinbutton status strong subscript suggestion superscript switch tab table tablist tabpanel term ' +
    'textbox time timer toolbar tooltip tree treegrid treeitem'
  ).split(' '),
);

const invalidRole: Rule = {
  id: 'invalid-role',
  cls: 'III',
  defaultSeverity: 'warning',
  check(el) {
    const value = el.staticValue('role');
    if (value === undefined || value.trim() === '') return null;
    const tokens = value.trim().toLowerCase().split(/\s+/);
    // A fallback list is valid if any token is a known role (the first valid one is used).
    if (tokens.some((t) => ARIA_ROLES.has(t) || t.startsWith('doc-') || t.startsWith('graphics-'))) return null;
    return {
      message:
        `role="${value.trim()}" is not a WAI-ARIA role, so it is ignored and the element keeps its native semantics ` +
        `(WAI-ARIA 1.2; WCAG SC 4.1.2; Class III).`,
    };
  },
};

export const contractRules: Rule[] = [
  requiredState,
  tabMissingSelected,
  requiredOwned,
  roleNameMissing,
  controlNameMissing,
  ariaHiddenFocusable,
  invalidAriaAttribute,
  invalidRole,
];
