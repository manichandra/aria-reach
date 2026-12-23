import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import picomatch from 'picomatch';
import { parseTemplate, type ElementInfo } from './template.js';
import { parseJsxSource } from './jsx.js';
import { extractVueTemplate } from './vue.js';
import { preprocessSvelte, SPREAD_ATTR } from './svelte.js';
import { allRules, type Rule, type Severity, type AntiPatternClass } from './rules.js';

export interface Finding {
  ruleId: string;
  cls: AntiPatternClass;
  severity: Severity;
  message: string;
  file: string;
  line: number;
  col: number;
}

export interface ScanOptions {
  exclude?: string[];
}

const TEMPLATE_EXTENSIONS = new Set(['.html', '.htm']);
const SOURCE_EXTENSIONS = new Set(['.ts', '.js', '.mjs', '.cjs']);
const JSX_EXTENSIONS = new Set(['.jsx', '.tsx']);
const JSX_IN_JS_HINT = /from\s+['"](react|preact|solid-js)['"]|\/\*\*\s*@jsx|React\.createElement/;
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.git']);

function normalizePath(path: string): string {
  return path.split(sep).join('/');
}

function createExcludeMatcher(exclude: string[]): (file: string) => boolean {
  if (exclude.length === 0) return () => false;
  const isMatch = picomatch(exclude.map(normalizePath), { dot: true, matchBase: true });
  return (file: string): boolean => isMatch(normalizePath(file));
}

function isExcluded(file: string, matchesExclude: (file: string) => boolean): boolean {
  const normalized = normalizePath(file);
  return matchesExclude(normalized);
}

export function collectFiles(paths: string[], options: ScanOptions = {}): string[] {
  const exclude = options.exclude ?? [];
  const matchesExclude = createExcludeMatcher(exclude);
  const files: string[] = [];
  const walk = (p: string): void => {
    const st = statSync(p);
    if (st.isDirectory()) {
      for (const entry of readdirSync(p)) {
        if (SKIP_DIRS.has(entry)) continue;
        walk(join(p, entry));
      }
      return;
    }
    const ext = extname(p).toLowerCase();
    if (p.endsWith('.min.js') || p.endsWith('.d.ts')) return;
    if (isExcluded(p, matchesExclude)) return;
    if (
      TEMPLATE_EXTENSIONS.has(ext) ||
      SOURCE_EXTENSIONS.has(ext) ||
      JSX_EXTENSIONS.has(ext) ||
      ext === '.vue' ||
      ext === '.svelte'
    )
      files.push(p);
  };
  for (const p of paths) walk(p);
  return files.sort();
}

function runRulesOnElements(
  elements: ElementInfo[],
  file: string,
  rules: Rule[],
  lineOffset = 0,
): Finding[] {
  const findings: Finding[] = [];
  for (const el of elements) {
    for (const rule of rules) {
      const result = rule.check(el);
      if (!result) continue;
      findings.push({
        ruleId: rule.id,
        cls: rule.cls,
        severity: result.severity ?? rule.defaultSeverity,
        message: result.message,
        file,
        line: el.line + lineOffset,
        col: el.col,
      });
    }
  }
  return findings;
}

function runRules(source: string, file: string, rules: Rule[], lineOffset = 0): Finding[] {
  return runRulesOnElements(parseTemplate(source), file, rules, lineOffset);
}

/**
 * Extract Angular inline templates (`template: \`...\``) from a TS/JS
 * component source, preserving the line offset of each template so findings
 * map back to real source lines.
 */
export function extractInlineTemplates(source: string): { template: string; lineOffset: number }[] {
  const out: { template: string; lineOffset: number }[] = [];
  const re = /template\s*:\s*`((?:[^`\\]|\\[\s\S])*)`/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source)) !== null) {
    const templateStart = match.index + match[0].indexOf('`') + 1;
    const lineOffset = source.slice(0, templateStart).split('\n').length - 1;
    out.push({ template: match[1], lineOffset });
  }
  return out;
}

export function scanSource(source: string, file: string, rules: Rule[] = allRules): Finding[] {
  const ext = extname(file).toLowerCase();
  if (SOURCE_EXTENSIONS.has(ext)) {
    const findings: Finding[] = [];
    const templates = extractInlineTemplates(source);
    for (const { template, lineOffset } of templates) {
      findings.push(...runRules(template, file, rules, lineOffset));
    }
    // JSX authored in plain .js files (for example MUI). Only when the file
    // has no Angular inline template and plausibly contains JSX.
    if (templates.length === 0 && JSX_IN_JS_HINT.test(source) && /<[A-Za-z][\w.]*[\s/>]/.test(source)) {
      findings.push(...runRulesOnElements(parseJsxSource(source), file, rules));
    }
    return findings;
  }
  if (JSX_EXTENSIONS.has(ext)) {
    return runRulesOnElements(parseJsxSource(source), file, rules);
  }
  if (ext === '.vue') {
    const block = extractVueTemplate(source);
    if (!block) return [];
    return runRules(block.template, file, rules, block.lineOffset);
  }
  if (ext === '.svelte') {
    const elements = parseTemplate(preprocessSvelte(source));
    for (const el of elements) {
      if (el.has(SPREAD_ATTR)) el.spread = true;
    }
    return runRulesOnElements(elements, file, rules);
  }
  return runRules(source, file, rules);
}

export function scanPaths(
  paths: string[],
  rules: Rule[] = allRules,
  options: ScanOptions = {},
): Finding[] {
  const findings: Finding[] = [];
  for (const file of collectFiles(paths, options)) {
    findings.push(...scanSource(readFileSync(file, 'utf8'), file, rules));
  }
  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.col - b.col);
  return findings;
}
