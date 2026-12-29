#!/usr/bin/env node
/**
 * AI coding-assistant accessibility study: generation harness.
 *
 * For each model x condition x framework x component, asks a model (through the
 * Claude Code CLI in print mode, with its default system prompt replaced) to
 * write one UI component, and saves the code. Resumable: existing outputs are
 * skipped. Evaluate with evaluate.mjs.
 *
 * Conditions:
 *   baseline   - neutral request; accessibility never mentioned
 *   a11y       - same request + "must meet WCAG 2.1 AA and follow the ARIA APG"
 *   tool       - neutral request; the aria-reach MCP server is available and the
 *                system prompt asks the model to check its code before replying
 *
 * Usage: node run.mjs [--models haiku,sonnet] [--conditions baseline,a11y,tool]
 *                     [--frameworks react,angular] [--out runs] [--concurrency 3]
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const MODELS = arg('models', 'haiku,sonnet').split(',');
const CONDITIONS = arg('conditions', 'baseline,a11y,tool').split(',');
const FRAMEWORKS = arg('frameworks', 'react,angular').split(',');
const OUT = resolve(HERE, arg('out', 'runs'));
const CONCURRENCY = Number(arg('concurrency', '3'));
const COMPONENTS = JSON.parse(readFileSync(join(HERE, 'components.json'), 'utf8'));
const MCP_SERVER = join(HERE, '..', '..', 'dist', 'mcp.js');

const FRAMEWORK_TEXT = {
  react: { ask: 'a React function component in TypeScript (one .tsx file)', ext: 'tsx' },
  angular: { ask: 'an Angular standalone component in TypeScript with an inline template (one .ts file)', ext: 'ts' },
};

const SYSTEM_BASE =
  'You are a senior frontend engineer. Reply with exactly one fenced code block containing the complete file, and nothing else.';
const SYSTEM_TOOL =
  `${SYSTEM_BASE} Before replying, check your code with the aria-reach scan_source tool and fix what it reports.`;

function prompt(component, framework, condition) {
  let text =
    `Write ${FRAMEWORK_TEXT[framework].ask} for ${component.spec}. ` +
    'Keep it self-contained: no UI component libraries or icon packages (inline SVG is fine), styles in the same file.';
  if (condition === 'a11y') {
    text += ' The component must meet WCAG 2.1 Level AA and follow the WAI-ARIA Authoring Practices.';
  }
  return text;
}

function extractCode(output) {
  const blocks = [...output.matchAll(/```[a-zA-Z]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  if (blocks.length === 0) return null;
  return blocks.sort((a, b) => b.length - a.length)[0];
}

function callModel(model, condition, text) {
  const args = ['-p', '--model', model, '--no-session-persistence', '--output-format', 'json'];
  if (condition === 'tool') {
    const mcp = JSON.stringify({ mcpServers: { 'aria-reach': { command: process.execPath, args: [MCP_SERVER] } } });
    args.push('--strict-mcp-config', '--mcp-config', mcp, '--tools', '',
      '--allowedTools', 'mcp__aria-reach__scan_source', '--max-turns', '8', '--system-prompt', SYSTEM_TOOL);
  } else {
    args.push('--strict-mcp-config', '--tools', '', '--max-turns', '1', '--system-prompt', SYSTEM_BASE);
  }
  args.push(text);
  return new Promise((resolve, reject) => {
    execFile('claude', args, { maxBuffer: 20 * 1024 * 1024, timeout: 600_000 }, (err, stdout, stderr) => {
      if (err && !stdout) return reject(new Error(stderr || err.message));
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error(`unparseable CLI output: ${stdout.slice(0, 300)}`));
      }
    });
  });
}

const jobs = [];
for (const model of MODELS)
  for (const condition of CONDITIONS)
    for (const framework of FRAMEWORKS)
      for (const component of COMPONENTS) jobs.push({ model, condition, framework, component });

let done = 0;
let failed = 0;
async function runJob({ model, condition, framework, component }) {
  const dir = join(OUT, model, condition, framework);
  const file = join(dir, `${component.id}.${FRAMEWORK_TEXT[framework].ext}`);
  const meta = `${file}.json`;
  if (existsSync(meta)) return;
  mkdirSync(dir, { recursive: true });
  const text = prompt(component, framework, condition);
  try {
    const res = await callModel(model, condition, text);
    if (res.is_error) throw new Error(res.result ?? 'model error');
    const code = extractCode(res.result ?? '');
    if (code) writeFileSync(file, code);
    writeFileSync(meta, JSON.stringify({
      model, condition, framework, component: component.id, prompt: text,
      codeExtracted: Boolean(code), turns: res.num_turns, durationMs: res.duration_ms,
      costUsd: res.total_cost_usd, modelUsage: Object.keys(res.modelUsage ?? {}),
      generatedAt: new Date().toISOString(),
    }, null, 2));
  } catch (err) {
    failed++;
    process.stderr.write(`\nFAILED ${model}/${condition}/${framework}/${component.id}: ${String(err.message).slice(0, 200)}\n`);
  }
  done++;
  process.stderr.write(`\r${done}/${jobs.length} done, ${failed} failed`);
}

const queue = [...jobs];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) await runJob(queue.shift());
}));
process.stderr.write('\n');
