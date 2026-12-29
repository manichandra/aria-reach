#!/usr/bin/env node
import { createRequire } from 'node:module';
import { scanPaths } from './scanner.js';
import { reach } from './reach.js';
import { formatFindings, formatGithub, formatReach } from './report.js';
import { formatSarif } from './sarif.js';
import { applyRuleSettings, loadConfig, shouldFail, type FailOn } from './config.js';

const require = createRequire(import.meta.url);
const { version } = require('../package.json') as { version: string };

const HELP = `aria-reach ${version}
Static analyzer for ARIA anti-patterns in shared component libraries.

Usage:
  aria-reach scan <files-or-dirs...> [options]
      Scan templates for the four anti-pattern classes: I Decorative Noise
      Injection, II Live Region Urgency Miscalibration, III Widget Role
      Contract Violations, IV Async State Desynchronization.
      Supported: .html/.htm, Angular inline templates in .ts/.js,
      React .jsx/.tsx, Vue .vue (SFC <template>), Svelte .svelte.
      Paths may also be set in .aria-reach.json.

  aria-reach reach <npm-packages...> [--a-hat <number>] [--json]
      Compute the Library Reach Index (LRI = weekly downloads x A-hat)
      for npm packages, to prioritize upstream remediation targets.

Options:
  --json           Machine-readable output
  --format <type>  Output format: pretty, json, github, sarif
                   (default: pretty)
  --config <file>  Configuration file (default: auto-detect .aria-reach.json)
  --exclude <pat>  Exclude matching files from scan; repeatable
                   Example: --exclude "**/*.spec.ts"
  --fail-on <level>  Exit 1 at this severity: error, warning, info, none
  --a-hat <n>      Deployments-per-download coefficient (default 0.1)
  -h, --help       Show this help
  -v, --version    Show version
`;

interface ParsedArgs {
  command: string | undefined;
  positional: string[];
  json: boolean;
  aHat: number;
  exclude: string[];
  format: 'pretty' | 'json' | 'github' | 'sarif' | undefined;
  config: string | undefined;
  failOn: FailOn | undefined;
}

function parseArgs(argv: string[]): ParsedArgs {
  const out: ParsedArgs = {
    command: undefined,
    positional: [],
    json: false,
    aHat: 0.1,
    exclude: [],
    format: undefined,
    config: undefined,
    failOn: undefined,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') {
      out.json = true;
      out.format = 'json';
    }
    else if (arg === '--format') {
      const next = argv[++i];
      if (next !== 'pretty' && next !== 'json' && next !== 'github' && next !== 'sarif') {
        console.error(`Invalid --format value: ${next ?? '(missing)'}`);
        process.exit(2);
      }
      out.format = next;
    }
    else if (arg === '--config') {
      const next = argv[++i];
      if (!next) {
        console.error('Missing value for --config');
        process.exit(2);
      }
      out.config = next;
    }
    else if (arg === '--exclude') {
      const next = argv[++i];
      if (!next) {
        console.error('Missing value for --exclude');
        process.exit(2);
      }
      out.exclude.push(next);
    }
    else if (arg === '--fail-on') {
      const next = argv[++i];
      if (next !== 'error' && next !== 'warning' && next !== 'info' && next !== 'none') {
        console.error(`Invalid --fail-on value: ${next ?? '(missing)'}`);
        process.exit(2);
      }
      out.failOn = next;
    }
    else if (arg === '--a-hat') {
      const next = argv[++i];
      const parsed = Number(next);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        console.error(`Invalid --a-hat value: ${next ?? '(missing)'}`);
        process.exit(2);
      }
      out.aHat = parsed;
    } else if (arg === '-h' || arg === '--help') {
      console.log(HELP);
      process.exit(0);
    } else if (arg === '-v' || arg === '--version') {
      console.log(version);
      process.exit(0);
    } else if (arg.startsWith('-')) {
      console.error(`Unknown option: ${arg}`);
      process.exit(2);
    } else if (out.command === undefined) out.command = arg;
    else out.positional.push(arg);
  }
  return out;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.command === 'scan') {
    const config = loadConfig(args.config);
    const paths = args.positional.length > 0 ? args.positional : (config.paths ?? []);
    if (paths.length === 0) {
      console.error('scan: provide at least one file or directory.\n');
      console.error(HELP);
      process.exit(2);
    }
    const findings = applyRuleSettings(
      scanPaths(paths, undefined, { exclude: [...(config.exclude ?? []), ...args.exclude] }),
      config.rules,
    );
    const format = args.format ?? 'pretty';
    if (format === 'json') console.log(JSON.stringify(findings, null, 2));
    else if (format === 'github') process.stdout.write(formatGithub(findings));
    else if (format === 'sarif') process.stdout.write(formatSarif(findings, version));
    else console.log(formatFindings(findings));
    // exitCode (not process.exit) so piped stdout flushes completely
    process.exitCode = shouldFail(findings, args.failOn ?? config.failOn ?? 'error') ? 1 : 0;
    return;
  }

  if (args.command === 'reach') {
    if (args.positional.length === 0) {
      console.error('reach: provide at least one npm package name.\n');
      console.error(HELP);
      process.exit(2);
    }
    const rows = await reach(args.positional, args.aHat);
    if (args.json) console.log(JSON.stringify(rows, null, 2));
    else console.log(formatReach(rows));
    return;
  }

  console.log(HELP);
  process.exit(args.command === undefined ? 0 : 2);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(2);
});
