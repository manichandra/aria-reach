// React (JSX/TSX), Vue SFC, and Svelte static extraction tests.
// Each `-bad` fixture seeds one instance of every statically detectable
// anti-pattern; each `-good` fixture is the remediated twin plus the
// framework-specific constructs that must NOT false-positive:
//  - options rendered inside expression children ({items.map(...)}, {#each})
//  - bound state (aria-selected={x}, :aria-selected, aria-pressed={x})
//  - spread props ({...rest}) suppressing missing-attribute rules
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { scanPaths, scanSource } from '../dist/index.js';

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const countBy = (findings, key) =>
  findings.reduce((acc, f) => {
    acc[f[key]] = (acc[f[key]] ?? 0) + 1;
    return acc;
  }, {});

const EXPECTED_BAD = {
  'decorative-separator-aria-hidden': 1,
  'svg-decorative-aria-hidden': 1,
  'assertive-live-region-review': 1,
  'listbox-missing-options': 1,
  'option-missing-aria-selected': 1,
  'aria-pressed-in-selection-context': 1,
  'haspopup-missing-aria-expanded': 1,
};
const EXPECTED_SEVERITIES = { error: 3, warning: 4 };

for (const [file, label] of [
  ['react-bad.tsx', 'React TSX'],
  ['vue-bad.vue', 'Vue SFC'],
  ['svelte-bad.svelte', 'Svelte'],
]) {
  test(`${label}: detects one instance of every runtime-class anti-pattern`, () => {
    const findings = scanPaths([fixture(file)]);
    assert.deepEqual(countBy(findings, 'ruleId'), EXPECTED_BAD);
    assert.deepEqual(countBy(findings, 'severity'), EXPECTED_SEVERITIES);
  });
}

for (const [file, label] of [
  ['react-good.tsx', 'React TSX'],
  ['vue-good.vue', 'Vue SFC'],
  ['svelte-good.svelte', 'Svelte'],
]) {
  test(`${label}: remediated twin scans clean (bindings, mapped options, spread)`, () => {
    assert.deepEqual(scanPaths([fixture(file)]), []);
  });
}

test('React TSX: finding lines map to real source lines', () => {
  const findings = scanPaths([fixture('react-bad.tsx')]);
  const assertive = findings.find((f) => f.ruleId === 'assertive-live-region-review');
  // <div aria-live="assertive"> is on line 14 of react-bad.tsx
  assert.equal(assertive.line, 14);
});

test('Vue SFC: finding lines include the <template> block offset', () => {
  const findings = scanPaths([fixture('vue-bad.vue')]);
  for (const f of findings) assert.ok(f.line > 5, `line ${f.line} should be inside the template block`);
  const assertive = findings.find((f) => f.ruleId === 'assertive-live-region-review');
  // <div aria-live="assertive"> is on line 12 of vue-bad.vue
  assert.equal(assertive.line, 12);
});

test('Svelte: finding lines survive script-blanking and brace preprocessing', () => {
  const findings = scanPaths([fixture('svelte-bad.svelte')]);
  const assertive = findings.find((f) => f.ruleId === 'assertive-live-region-review');
  // <div aria-live="assertive"> is on line 11 of svelte-bad.svelte
  assert.equal(assertive.line, 11);
});

test('Svelte: preprocessing never adds or drops a line', () => {
  const source = [
    '<Icon',
    '  name="x"',
    '/>',
    '<input',
    '  value={',
    '    a',
    '  }',
    '/>',
    '<Row',
    '  {...',
    '    rest',
    '  }',
    '/>',
    '<div aria-live="assertive">Saved</div>',
  ].join('\n');
  const [finding] = scanSource(source, 'x.svelte');
  assert.equal(finding.line, 14);
});

test('Vue: lines stay correct after an attribute value with a line ending in &&', () => {
  const source = ['<template>', '<p v-if="a &&', '  b &&', '  c">x</p>', '<div aria-live="assertive">Saved</div>', '</template>'].join('\n');
  const [finding] = scanSource(source, 'x.vue');
  assert.equal(finding.line, 5);
});
