// Library-fingerprint attribution tests (likely-origin heuristic).
// Each seeded defect is an assertive live region (a rule that fires on the
// element itself), wrapped in a container carrying one library's fingerprint,
// so `origin` must resolve via the ancestor walk.
//
// Runs under jsdom, same bootstrap as browser.test.js: DOM globals must be
// installed and console silenced BEFORE importing the browser bundle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const cases = [
  // class-prefix fingerprints (existing + new)
  { attrs: 'class="p-breadcrumb"', origin: 'PrimeNG / PrimeFaces' },
  { attrs: 'class="mat-calendar"', origin: 'Angular Material / CDK' },
  { attrs: 'class="ant-select"', origin: 'Ant Design / NG-ZORRO' },
  { attrs: 'class="ag-root-wrapper"', origin: 'AG Grid' },
  { attrs: 'class="cds-dropdown"', origin: 'Carbon Design System (IBM)' },
  { attrs: 'class="slds-combobox"', origin: 'Salesforce Lightning Design System' },
  { attrs: 'class="clr-select-wrapper"', origin: 'Clarity (VMware)' },
  { attrs: 'class="nb-select"', origin: 'Nebular' },
  { attrs: 'class="tui-select"', origin: 'Taiga UI' },
  { attrs: 'class="fui-Dropdown"', origin: 'Fluent UI (Microsoft)' },
  { attrs: 'class="mantine-Select-root"', origin: 'Mantine' },
  { attrs: 'class="tox-toolbar"', origin: 'TinyMCE' },
  { attrs: 'class="ck-dropdown"', origin: 'CKEditor' },
  { attrs: 'class="fc-daygrid"', origin: 'FullCalendar' },
  { attrs: 'class="swiper-wrapper"', origin: 'Swiper' },
  { attrs: 'class="select2-container"', origin: 'Select2' },
  { attrs: 'class="choices__list"', origin: 'Choices.js' },
  { attrs: 'class="leaflet-control"', origin: 'Leaflet' },
  { attrs: 'class="highcharts-container"', origin: 'Highcharts' },
  { attrs: 'class="react-select__control"', origin: 'React Select' },
  // tag-name fingerprint (tokens include the lowercased tag)
  { tag: 'ion-select', attrs: '', origin: 'Ionic' },
  // attribute-name fingerprints (headless / data-* marked libraries)
  { attrs: 'data-bs-toggle="dropdown"', origin: 'Bootstrap 5' },
  { attrs: 'data-radix-collection-item=""', origin: 'Radix UI' },
  { attrs: 'data-headlessui-state="open"', origin: 'Headless UI' },
  { attrs: 'data-reach-listbox=""', origin: 'Reach UI' },
  { attrs: 'data-slate-editor="true"', origin: 'Slate' },
];

const html = `<!doctype html><html><body>
  ${cases
    .map(
      (c, i) =>
        `<${c.tag ?? 'div'} ${c.attrs}><div aria-live="assertive" id="case-${i}">x</div></${c.tag ?? 'div'}>`,
    )
    .join('\n')}
  <div><div aria-live="assertive" id="case-none">x</div></div>
</body></html>`;

const dom = new JSDOM(html);
const w = dom.window;
for (const k of ['window', 'document', 'Document', 'Element', 'HTMLElement', 'Node', 'SVGElement']) {
  globalThis[k] = k === 'window' ? w : k === 'document' ? w.document : w[k];
}
w.Element.prototype.scrollIntoView = () => {};

const real = { log: console.log, group: console.group, groupEnd: console.groupEnd, table: console.table };
console.log = console.group = console.groupEnd = console.table = () => {};
await import('../dist/browser.js');
Object.assign(console, real);

const findings = w.ariaReach.scan();
const originFor = (id) => {
  const hit = findings.find((f) => f.element && f.element.id === id);
  assert.ok(hit, `expected a finding on #${id}`);
  return hit.origin;
};

for (const [i, c] of cases.entries()) {
  test(`origin via ${c.tag ?? c.attrs} → ${c.origin}`, () => {
    assert.equal(originFor(`case-${i}`), c.origin);
  });
}

test('no fingerprint → origin is null', () => {
  assert.equal(originFor('case-none'), null);
});
