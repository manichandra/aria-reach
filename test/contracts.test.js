import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanSource } from '../dist/index.js';

const ids = (src, file = 'x.html') => scanSource(src, file).map((f) => f.ruleId);
const has = (src, id, file) => ids(src, file).includes(id);

test('required-aria-state: flags missing required states, accepts native and bound state', () => {
  assert.ok(has('<div role="checkbox" tabindex="0">Remember me</div>', 'required-aria-state'));
  assert.ok(has('<div role="switch" tabindex="0">Wi-Fi</div>', 'required-aria-state'));
  assert.ok(has('<input role="combobox" aria-label="City">', 'required-aria-state'));
  assert.ok(has('<div role="slider" aria-label="Volume" tabindex="0"></div>', 'required-aria-state'));
  assert.ok(!has('<div role="checkbox" aria-checked="false" tabindex="0">x</div>', 'required-aria-state'));
  assert.ok(!has('<div role="checkbox" [attr.aria-checked]="on" tabindex="0">x</div>', 'required-aria-state', 'x.html'));
  assert.ok(!has('<input type="checkbox" role="switch">', 'required-aria-state'));
  assert.ok(!has('<input type="range" role="slider">', 'required-aria-state'));
  assert.ok(!has('<input role="combobox" aria-expanded="false">', 'required-aria-state'));
});

test('tab-missing-aria-selected and required-owned-elements', () => {
  assert.ok(has('<div role="tablist" aria-label="t"><button role="tab">One</button></div>', 'tab-missing-aria-selected'));
  assert.ok(!has('<div role="tablist"><button role="tab" aria-selected="true">One</button></div>', 'tab-missing-aria-selected'));
  assert.ok(has('<div role="tablist"><button>One</button></div>', 'required-owned-elements'));
  assert.ok(has('<ul role="menu"><li>Cut</li></ul>', 'required-owned-elements'));
  assert.ok(!has('<ul role="menu"><li role="menuitem">Cut</li></ul>', 'required-owned-elements'));
  assert.ok(!has('<div role="tablist"><ng-content></ng-content></div>', 'required-owned-elements'));
  assert.ok(!has('<div role="tablist"><my-tab></my-tab></div>', 'required-owned-elements'));
  assert.ok(!has('<div role="radiogroup"><input type="radio" name="a"></div>', 'required-owned-elements'));
  assert.ok(!has('<div role="tablist"><Tab /></div>', 'required-owned-elements', 'x.vue'.replace('.vue', '.html')));
});

test('role-accessible-name-missing', () => {
  assert.ok(has('<div role="dialog"><p>Saved</p></div>', 'role-accessible-name-missing'));
  assert.ok(has('<span role="img"></span>', 'role-accessible-name-missing'));
  assert.ok(!has('<div role="dialog" aria-labelledby="h"><h2 id="h">Edit</h2></div>', 'role-accessible-name-missing'));
  assert.ok(!has('<div role="dialog" [attr.aria-label]="title"></div>', 'role-accessible-name-missing'));
  assert.ok(!has('<svg role="img"><title>Chart</title></svg>', 'role-accessible-name-missing'));
});

test('control-name-missing: icon-only controls flagged; text, labels, projection and expressions accepted', () => {
  assert.ok(has('<button><svg aria-hidden="true"><path d="M0"/></svg></button>', 'control-name-missing'));
  assert.ok(has('<button><i class="pi pi-times"></i></button>', 'control-name-missing'));
  assert.ok(has('<a href="/x"><span aria-hidden="true">Home</span></a>', 'control-name-missing'));
  assert.ok(has('<div role="button" tabindex="0"></div>', 'control-name-missing'));
  assert.ok(!has('<button>Save</button>', 'control-name-missing'));
  assert.ok(!has('<button aria-label="Close"><svg aria-hidden="true"></svg></button>', 'control-name-missing'));
  assert.ok(!has('<button>{{ label }}</button>', 'control-name-missing'));
  assert.ok(!has('<button><span class="sr-only">Close</span><svg aria-hidden="true"></svg></button>', 'control-name-missing'));
  assert.ok(!has('<button><ng-content></ng-content></button>', 'control-name-missing'));
  assert.ok(!has('<button><mat-icon>close</mat-icon></button>', 'control-name-missing'));
  assert.ok(!has('<button><img src="x.png" alt="Close"></button>', 'control-name-missing'));
  assert.ok(!has('<button [attr.aria-label]="label"></button>', 'control-name-missing'));
  assert.ok(!has('<a>Not a link</a>', 'control-name-missing'));
  const jsx = (body) => `export const C = () => (${body});`;
  assert.ok(!has(jsx('<button>{label}</button>'), 'control-name-missing', 'c.tsx'));
  assert.ok(!has(jsx('<button><CloseIcon /></button>'), 'control-name-missing', 'c.tsx'));
  assert.ok(has(jsx('<button><svg aria-hidden="true" /></button>'), 'control-name-missing', 'c.tsx'));
  assert.ok(!has(jsx('<button {...props} />'), 'control-name-missing', 'c.tsx'));
  // Vue PascalCase component (lower-cased by the HTML parser) is treated as opaque
  assert.ok(!has('<template><button><CloseIcon /></button></template>', 'control-name-missing', 'c.vue'));
});

test('aria-hidden-focusable', () => {
  assert.ok(has('<button aria-hidden="true">x</button>', 'aria-hidden-focusable'));
  assert.ok(has('<div aria-hidden="true"><a href="/x">x</a></div>', 'aria-hidden-focusable'));
  assert.ok(has('<span aria-hidden="true" tabindex="0">x</span>', 'aria-hidden-focusable'));
  assert.ok(!has('<button aria-hidden="true" tabindex="-1">x</button>', 'aria-hidden-focusable'));
  assert.ok(!has('<div aria-hidden="true"><button disabled>x</button></div>', 'aria-hidden-focusable'));
  assert.ok(!has('<div aria-hidden="true" inert><button>x</button></div>', 'aria-hidden-focusable'));
  assert.ok(!has('<span aria-hidden="true">›</span>', 'aria-hidden-focusable'));
});

test('invalid-aria-attribute and invalid-role', () => {
  const typo = scanSource('<div aria-labeledby="h">x</div>', 'x.html').find((f) => f.ruleId === 'invalid-aria-attribute');
  assert.ok(typo);
  assert.match(typo.message, /aria-labelledby/);
  assert.ok(has('<div [attr.aria-lable]="x">x</div>', 'invalid-aria-attribute'));
  assert.ok(!has('<div aria-label="x" aria-describedby="y" aria-description="z">x</div>', 'invalid-aria-attribute'));
  assert.ok(has('<div role="buton">x</div>', 'invalid-role'));
  assert.ok(!has('<div role="switch checkbox">x</div>', 'invalid-role'));
  assert.ok(!has('<section role="doc-chapter">x</section>', 'invalid-role'));
  assert.ok(!has('<div [attr.role]="r">x</div>', 'invalid-role'));
});

test('good.html stays clean under the new rules', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('./fixtures/good.html', import.meta.url), 'utf8');
  const newRules = new Set([
    'required-aria-state', 'tab-missing-aria-selected', 'required-owned-elements', 'role-accessible-name-missing',
    'control-name-missing', 'aria-hidden-focusable', 'invalid-aria-attribute', 'invalid-role',
  ]);
  assert.deepEqual(scanSource(src, 'good.html').filter((f) => newRules.has(f.ruleId)), []);
});

test('required-owned-elements: grid needs rows (div grid flagged, table grid passes)', () => {
  const ids = (src) => scanSource(src, 'x.html').filter((f) => f.ruleId === 'required-owned-elements').length;
  assert.equal(ids('<div role="grid" aria-label="May"><div role="gridcell">1</div></div>'), 1);
  assert.equal(ids('<table role="grid" aria-label="May"><tr><td role="gridcell">1</td></tr></table>'), 0);
  assert.equal(ids('<div role="grid" aria-label="May"><div role="row"><div role="gridcell">1</div></div></div>'), 0);
});

test('svg-decorative-aria-hidden: an svg inside an aria-hidden ancestor is not flagged', () => {
  const n = (src) => scanSource(src, 'x.html').filter((f) => f.ruleId === 'svg-decorative-aria-hidden').length;
  assert.equal(n('<span aria-hidden="true"><svg viewBox="0 0 1 1"><path d="M0 0"/></svg></span>'), 0);
  assert.equal(n('<span><svg viewBox="0 0 1 1"><path d="M0 0"/></svg></span>'), 1);
});
