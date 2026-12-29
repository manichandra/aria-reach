#!/usr/bin/env node
/**
 * AI coding-assistant accessibility study: evaluation.
 *
 * Scores every generated component with aria-reach and with an independent
 * linter that aria-reach's author did not write: eslint-plugin-jsx-a11y
 * (React) or angular-eslint's template accessibility rules (Angular). The
 * independent linter matters for the "tool" condition, where the model saw
 * aria-reach's own feedback.
 *
 * Usage: node evaluate.mjs [--runs runs] [--out results]
 * Output: <out>/findings.csv, <out>/summary.json, <out>/summary.md
 */
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';
import angularTemplate from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';
import { scanSource } from '../../dist/index.js';
import { apgCoverage } from './apg-signals.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const RUNS = resolve(HERE, arg('runs', 'runs'));
const OUT = resolve(HERE, arg('out', 'results'));

const ANGULAR_A11Y_RULES = [
  'alt-text', 'click-events-have-key-events', 'elements-content', 'interactive-supports-focus',
  'label-has-associated-control', 'mouse-events-have-key-events', 'no-autofocus', 'no-distracting-elements',
  'role-has-required-aria', 'table-scope', 'valid-aria',
];

const eslint = new ESLint({
  cwd: RUNS,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.tsx'],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { 'jsx-a11y': jsxA11y },
      rules: jsxA11y.flatConfigs.recommended.rules,
    },
    {
      files: ['**/*.ts'],
      languageOptions: { parser: tseslint.parser },
      processor: angularTemplate.processors['extract-inline-html'],
    },
    {
      files: ['**/*.html'],
      languageOptions: { parser: angularTemplateParser },
      plugins: { '@angular-eslint/template': angularTemplate },
      rules: Object.fromEntries(ANGULAR_A11Y_RULES.map((r) => [`@angular-eslint/template/${r}`, 'error'])),
    },
  ],
});

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx|ts)$/.test(name)) yield p;
  }
}

if (!existsSync(RUNS)) throw new Error(`No runs directory at ${RUNS}`);
const rows = [];
const perFile = [];
for (const file of walk(RUNS)) {
  const [model, condition, framework, base] = relative(RUNS, file).split(sep);
  const component = base.replace(/\.(tsx|ts)$/, '');
  const source = readFileSync(file, 'utf8');
  const ar = scanSource(source, file);
  const [lint] = await eslint.lintFiles([file]);
  const lintMsgs = lint.messages.filter((m) => m.ruleId && !m.fatal && /^(jsx-a11y\/|@angular-eslint\/template\/)/.test(m.ruleId));
  const parseError = lint.messages.some((m) => m.fatal);
  for (const f of ar) rows.push([model, condition, framework, component, 'aria-reach', f.ruleId, f.severity, f.line]);
  for (const m of lintMsgs) rows.push([model, condition, framework, component, 'independent', m.ruleId, m.severity === 2 ? 'error' : 'warning', m.line]);
  const apg = apgCoverage(component, source);
  perFile.push({
    model, condition, framework, component, parseError,
    apgPresent: apg?.present ?? 0, apgTotal: apg?.total ?? 0, apgMissing: apg?.missing ?? [],
    ariaReachErrors: ar.filter((f) => f.severity === 'error').length,
    ariaReachWarnings: ar.filter((f) => f.severity === 'warning').length,
    independent: lintMsgs.length,
  });
}

const groups = new Map();
for (const r of perFile) {
  const key = `${r.model}|${r.condition}|${r.framework}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(r);
}
const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : '-');
const mean = (xs) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2) : '-');
const summary = [...groups.entries()].sort().map(([key, rs]) => {
  const [model, condition, framework] = key.split('|');
  return {
    model, condition, framework, n: rs.length,
    withAriaReachError: rs.filter((r) => r.ariaReachErrors > 0).length,
    withAnyAriaReachFinding: rs.filter((r) => r.ariaReachErrors + r.ariaReachWarnings > 0).length,
    withIndependentFinding: rs.filter((r) => r.independent > 0).length,
    meanAriaReachFindings: mean(rs.map((r) => r.ariaReachErrors + r.ariaReachWarnings)),
    meanIndependentFindings: mean(rs.map((r) => r.independent)),
    parseErrors: rs.filter((r) => r.parseError).length,
    apgCoverage: (() => { const p = rs.reduce((a, r) => a + r.apgPresent, 0), t = rs.reduce((a, r) => a + r.apgTotal, 0); return t ? p / t : 0; })(),
  };
});
const topRules = {};
for (const [, , , , tool, rule] of rows) {
  const k = `${tool}:${rule}`;
  topRules[k] = (topRules[k] ?? 0) + 1;
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'findings.csv'),
  ['model,condition,framework,component,tool,rule,severity,line', ...rows.map((r) => r.join(','))].join('\n') + '\n');
writeFileSync(join(OUT, 'summary.json'), JSON.stringify({ summary, perFile, topRules }, null, 2));
const md = [
  '| Model | Condition | Framework | n | ≥1 aria-reach error | Any aria-reach finding | Any independent-linter finding | Mean aria-reach findings | Mean independent findings | APG signal coverage |',
  '|---|---|---|---:|---:|---:|---:|---:|---:|---:|',
  ...summary.map((s) =>
    `| ${s.model} | ${s.condition} | ${s.framework} | ${s.n} | ${pct(s.withAriaReachError, s.n)} | ${pct(s.withAnyAriaReachFinding, s.n)} | ` +
    `${pct(s.withIndependentFinding, s.n)} | ${s.meanAriaReachFindings} | ${s.meanIndependentFindings} | ${Math.round(100 * s.apgCoverage)}% |`),
  '',
  'Most frequent rules:',
  '',
  ...Object.entries(topRules).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `- ${k}: ${v}`),
];
writeFileSync(join(OUT, 'summary.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
