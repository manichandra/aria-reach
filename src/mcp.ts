#!/usr/bin/env node
/**
 * aria-reach MCP server (Model Context Protocol, stdio transport).
 *
 * Lets AI coding agents run aria-reach on the code they write or review.
 * Dependency-free: newline-delimited JSON-RPC 2.0 over stdin/stdout.
 *
 * Tools:
 *   scan_source   scan a snippet (HTML, Angular, JSX/TSX, Vue, Svelte) given as text
 *   scan_paths    scan files or directories on disk
 *   list_rules    list the rules and their anti-pattern classes
 *   library_reach compute the Library Reach Index for npm packages
 */
import { createRequire } from 'node:module';
import { createInterface } from 'node:readline';
import { scanPaths, scanSource, type Finding } from './scanner.js';
import { allRules } from './rules.js';
import { reach } from './reach.js';
import { RULE_SUMMARIES } from './sarif.js';

const require = createRequire(import.meta.url);
const { version } = require('../package.json') as { version: string };

const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: number | string | null;
  method: string;
  params?: Record<string, unknown>;
}

const TOOLS = [
  {
    name: 'scan_source',
    description:
      'Scan a UI template or component source for ARIA anti-patterns. Pass the code as text and a filename ' +
      'whose extension selects the parser (.html, .ts with an Angular inline template, .jsx, .tsx, .vue, .svelte).',
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', description: 'The code to scan.' },
        filename: {
          type: 'string',
          description: 'File name used to choose the parser, for example "button.component.html" or "Menu.tsx".',
        },
      },
      required: ['source', 'filename'],
    },
  },
  {
    name: 'scan_paths',
    description: 'Scan files or directories on disk for ARIA anti-patterns.',
    inputSchema: {
      type: 'object',
      properties: {
        paths: { type: 'array', items: { type: 'string' }, description: 'Files or directories to scan.' },
        exclude: { type: 'array', items: { type: 'string' }, description: 'Glob patterns to skip.' },
      },
      required: ['paths'],
    },
  },
  {
    name: 'list_rules',
    description: 'List the aria-reach rules, their anti-pattern class and default severity.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'library_reach',
    description:
      'Compute the Library Reach Index (weekly npm downloads x A-hat) for npm packages, to rank which ' +
      'component libraries to fix upstream first. Requires network access to api.npmjs.org.',
    inputSchema: {
      type: 'object',
      properties: {
        packages: { type: 'array', items: { type: 'string' } },
        aHat: { type: 'number', description: 'Deployments-per-download coefficient (default 0.1).' },
      },
      required: ['packages'],
    },
  },
];

function summarize(findings: Finding[]): string {
  if (findings.length === 0) return 'No ARIA anti-patterns detected.';
  const lines = findings.map(
    (f) => `${f.file}:${String(f.line)}:${String(f.col)} ${f.severity} [Class ${f.cls}] ${f.ruleId}: ${f.message}`,
  );
  return `${String(findings.length)} finding(s):\n${lines.join('\n')}`;
}

function stringArray(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || !value.every((v) => typeof v === 'string')) {
    throw new Error(`"${name}" must be an array of strings`);
  }
  return value as string[];
}

async function callTool(name: string, args: Record<string, unknown>) {
  if (name === 'scan_source') {
    if (typeof args.source !== 'string' || typeof args.filename !== 'string') {
      throw new Error('"source" and "filename" must be strings');
    }
    const findings = scanSource(args.source, args.filename);
    return { content: [{ type: 'text', text: summarize(findings) }], structuredContent: { findings } };
  }
  if (name === 'scan_paths') {
    const paths = stringArray(args.paths, 'paths');
    const exclude = args.exclude === undefined ? [] : stringArray(args.exclude, 'exclude');
    const findings = scanPaths(paths, undefined, { exclude });
    return { content: [{ type: 'text', text: summarize(findings) }], structuredContent: { findings } };
  }
  if (name === 'list_rules') {
    const rules = allRules.map((r) => ({
      id: r.id,
      class: r.cls,
      defaultSeverity: r.defaultSeverity,
      summary: RULE_SUMMARIES[r.id] ?? '',
    }));
    const text = rules.map((r) => `${r.id} (Class ${r.class}, ${r.defaultSeverity}): ${r.summary}`).join('\n');
    return { content: [{ type: 'text', text }], structuredContent: { rules } };
  }
  if (name === 'library_reach') {
    const packages = stringArray(args.packages, 'packages');
    const aHat = typeof args.aHat === 'number' && args.aHat > 0 ? args.aHat : 0.1;
    const rows = await reach(packages, aHat);
    const text = rows
      .map((r) => `${r.pkg}: ${r.weeklyDownloads.toLocaleString('en-US')} downloads/week, LRI ${r.lri.toLocaleString('en-US')}`)
      .join('\n');
    return { content: [{ type: 'text', text }], structuredContent: { rows } };
  }
  throw new Error(`Unknown tool: ${name}`);
}

async function handle(req: JsonRpcRequest): Promise<unknown> {
  switch (req.method) {
    case 'initialize': {
      const requested = req.params?.protocolVersion;
      const protocolVersion =
        typeof requested === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
          ? requested
          : SUPPORTED_PROTOCOL_VERSIONS[0];
      return {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'aria-reach', version },
        instructions:
          'Use scan_source on UI code you generate or edit to catch ARIA anti-patterns before committing. ' +
          'Findings cite the WCAG success criterion involved; info-level findings need human review.',
      };
    }
    case 'ping':
      return {};
    case 'tools/list':
      return { tools: TOOLS };
    case 'tools/call': {
      const name = req.params?.name;
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
      if (typeof name !== 'string') throw Object.assign(new Error('Missing tool name'), { code: -32602 });
      if (!TOOLS.some((t) => t.name === name)) {
        throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32602 });
      }
      try {
        return await callTool(name, args);
      } catch (err) {
        // Tool execution errors are reported in the result so the model can see and correct them.
        return { content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }], isError: true };
      }
    }
    default:
      throw Object.assign(new Error(`Method not found: ${req.method}`), { code: -32601 });
  }
}

function send(message: object): void {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

const rl = createInterface({ input: process.stdin });
rl.on('line', (line) => {
  if (line.trim() === '') return;
  let req: JsonRpcRequest;
  try {
    req = JSON.parse(line) as JsonRpcRequest;
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  const isNotification = req.id === undefined;
  handle(req).then(
    (result) => {
      if (!isNotification) send({ jsonrpc: '2.0', id: req.id, result });
    },
    (err: unknown) => {
      if (isNotification) return;
      const code = (err as { code?: number }).code ?? -32603;
      send({ jsonrpc: '2.0', id: req.id, error: { code, message: err instanceof Error ? err.message : String(err) } });
    },
  );
});
