#!/usr/bin/env node
/**
 * Ecosystem scan harness for the "State of ARIA in npm UI libraries" report.
 *
 * For each configured library: downloads the default-branch source tarball,
 * scans it with aria-reach, filters out test/spec files, fetches live npm
 * download counts, and aggregates findings per taxonomy class.
 *
 * Usage:  npm run build && node scripts/ecosystem-scan.mjs
 * Output: reports/ecosystem-scan-<date>.json + markdown table on stdout
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allRules, collectFiles, scanPaths } from '../dist/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { version: SCANNER_VERSION } = require('../package.json');
const CACHE = process.env.ARIA_REACH_SCAN_CACHE ?? '/tmp/aria-reach-ecosystem';
const LIBRARY_FILTER = process.env.ARIA_REACH_SCAN_LIB;
const A_HAT = 0.1;

// Only libraries whose authoring format the static scanner can actually see are
// included (templates / JSX-in-TSX / SFCs / .svelte). Libraries authored mainly
// as render-function calls (`h()`, `createVNode`) or JSX in plain `.js` (MUI,
// Naive UI, Quasar) are excluded rather than misreported as "clean".
const LIBS = [
  // Angular
  { eco: 'angular', pkg: '@openng/optimus-ui', gh: 'openng-org/optimus-ui', srcCandidates: ['packages/optimus-ui/src'] },
  { eco: 'angular', pkg: 'primeng', gh: 'primefaces/primeng', srcCandidates: ['packages/primeng/src', 'src/app/components'] },
  { eco: 'angular', pkg: '@angular/material', gh: 'angular/components', srcCandidates: ['src/material'] },
  { eco: 'angular', pkg: 'ng-zorro-antd', gh: 'NG-ZORRO/ng-zorro-antd', srcCandidates: ['components'] },
  { eco: 'angular', pkg: '@ng-bootstrap/ng-bootstrap', gh: 'ng-bootstrap/ng-bootstrap', srcCandidates: ['src'] },
  { eco: 'angular', pkg: 'ngx-bootstrap', gh: 'valor-software/ngx-bootstrap', srcCandidates: ['src'] },
  { eco: 'angular', pkg: '@nebular/theme', gh: 'akveo/nebular', srcCandidates: ['src/framework/theme', 'src/framework'] },
  { eco: 'angular', pkg: '@taiga-ui/core', gh: 'taiga-family/taiga-ui', srcCandidates: ['projects/core', 'projects'] },
  { eco: 'angular', pkg: '@clr/angular', gh: 'vmware-clarity/ng-clarity', srcCandidates: ['projects/angular/src', 'projects/angular', 'projects'] },
  // React (TSX-authored)
  { eco: 'react', pkg: 'antd', gh: 'ant-design/ant-design', srcCandidates: ['components'] },
  { eco: 'react', pkg: '@chakra-ui/react', gh: 'chakra-ui/chakra-ui', srcCandidates: ['packages/react/src'] },
  { eco: 'react', pkg: '@mantine/core', gh: 'mantinedev/mantine', srcCandidates: ['packages/@mantine/core/src'] },
  { eco: 'react', pkg: 'react-bootstrap', gh: 'react-bootstrap/react-bootstrap', srcCandidates: ['src'] },
  { eco: 'react', pkg: '@mui/material', gh: 'mui/material-ui', srcCandidates: ['packages/mui-material/src'] },
  { eco: 'react', pkg: '@headlessui/react', gh: 'tailwindlabs/headlessui', srcCandidates: ['packages/@headlessui-react/src'] },
  { eco: 'react', pkg: 'react-aria-components', gh: 'adobe/react-spectrum', srcCandidates: ['packages/react-aria-components/src'] },
  { eco: 'react', pkg: 'radix-ui', gh: 'radix-ui/primitives', srcCandidates: ['packages/react'] },
  { eco: 'react', pkg: 'shadcn', gh: 'shadcn-ui/ui', srcCandidates: ['apps/v4/registry/new-york-v4/ui', 'apps/www/registry/new-york/ui'], note: 'copy-in registry components; npm downloads are of the CLI, not the components' },
  // Web components (Stencil TSX)
  { eco: 'web-components', pkg: '@ionic/core', gh: 'ionic-team/ionic-framework', srcCandidates: ['core/src/components'] },
  // Vue (SFC-authored)
  { eco: 'vue', pkg: 'vuetify', gh: 'vuetifyjs/vuetify', srcCandidates: ['packages/vuetify/src/components'] },
  { eco: 'vue', pkg: 'element-plus', gh: 'element-plus/element-plus', srcCandidates: ['packages/components'] },
  { eco: 'vue', pkg: 'primevue', gh: 'primefaces/primevue', srcCandidates: ['packages/primevue/src', 'components/lib'] },
  // Svelte
  { eco: 'svelte', pkg: 'carbon-components-svelte', gh: 'carbon-design-system/carbon-components-svelte', srcCandidates: ['src'] },
  { eco: 'svelte', pkg: 'flowbite-svelte', gh: 'themesberg/flowbite-svelte', srcCandidates: ['src/lib'] },
];

const TEST_FILE_RE = /\.spec\.|\.test\.|\.stories\.|\/(test|tests|testing|e2e|__tests__|fixtures|schematics|demo|demos|docs|documentation|example|examples)\//;
const TEST_EXCLUDES = [
  '**/*.spec.*',
  '**/*.test.*',
  '**/*.stories.*',
  '**/{test,tests,testing,e2e,__tests__,fixtures,schematics,demo,demos,docs,documentation,example,examples}/**',
];

async function defaultBranch(gh) {
  const res = await fetch(`https://api.github.com/repos/${gh}`);
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${gh}`);
  return (await res.json()).default_branch;
}

async function weeklyDownloads(pkg) {
  const url = `https://api.npmjs.org/downloads/point/last-week/${pkg.split('/').map(encodeURIComponent).join('/')}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return (await res.json()).downloads ?? null;
}

async function headSha(gh, branch) {
  const res = await fetch(`https://api.github.com/repos/${gh}/commits/${branch}`);
  if (!res.ok) throw new Error(`GitHub commits API ${res.status} for ${gh}`);
  return (await res.json()).sha;
}

async function fetchSource(gh, sha) {
  const dest = join(CACHE, `${gh.replace('/', '__')}__${sha.slice(0, 12)}`);
  const ready = join(dest, '.aria-reach-ready');
  if (existsSync(ready)) return dest;

  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  const archive = join(CACHE, `${gh.replace('/', '__')}__${sha.slice(0, 12)}.tar.gz`);
  try {
    const response = await fetch(`https://codeload.github.com/${gh}/tar.gz/${sha}`);
    if (!response.ok) throw new Error(`GitHub archive ${response.status} for ${gh}@${sha}`);
    writeFileSync(archive, Buffer.from(await response.arrayBuffer()));
    execFileSync('tar', ['xzf', archive, '--strip-components=1', '-C', dest], {
      stdio: 'pipe',
      timeout: 300_000,
    });
    writeFileSync(ready, `${gh}@${sha}\n`);
    return dest;
  } catch (error) {
    rmSync(dest, { recursive: true, force: true });
    throw error;
  } finally {
    rmSync(archive, { force: true });
  }
}

function aggregate(findings) {
  const by = (key) =>
    findings.reduce((acc, f) => ((acc[f[key]] = (acc[f[key]] ?? 0) + 1), acc), {});
  const topRules = Object.entries(by('ruleId'))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([rule, n]) => `${rule} (${n})`);
  return {
    total: findings.length,
    affectedFiles: new Set(findings.map((f) => f.file)).size,
    bySeverity: by('severity'),
    byClass: by('cls'),
    topRules,
  };
}

const libraries = LIBRARY_FILTER
  ? LIBS.filter((lib) => lib.pkg === LIBRARY_FILTER || lib.gh === LIBRARY_FILTER)
  : LIBS;
if (libraries.length === 0) {
  throw new Error(`No ecosystem library matches ARIA_REACH_SCAN_LIB=${LIBRARY_FILTER}`);
}

const results = [];
mkdirSync(CACHE, { recursive: true });
for (const lib of libraries) {
  process.stderr.write(`\n→ ${lib.pkg} (${lib.gh}) ... `);
  try {
    const branch = await defaultBranch(lib.gh);
    const sha = await headSha(lib.gh, branch);
    const dest = await fetchSource(lib.gh, sha);
    const srcDir = lib.srcCandidates.map((c) => join(dest, c)).find(existsSync) ?? dest;
    const scannedFiles = collectFiles([srcDir], { exclude: TEST_EXCLUDES }).length;
    const startedAt = performance.now();
    const findings = scanPaths([srcDir], undefined, { exclude: TEST_EXCLUDES })
      .filter((f) => !TEST_FILE_RE.test(f.file));
    const scanDurationMs = Math.round(performance.now() - startedAt);
    const downloads = await weeklyDownloads(lib.pkg);
    const agg = aggregate(findings);
    results.push({
      eco: lib.eco,
      pkg: lib.pkg,
      repo: `https://github.com/${lib.gh}`,
      branch,
      sha,
      scannedPath: srcDir.replace(dest, '.'),
      scannedFiles,
      scanDurationMs,
      weeklyDownloads: downloads,
      lri: downloads ? Math.round(downloads * A_HAT) : null,
      ...agg,
    });
    process.stderr.write(
      `${String(agg.total)} findings in ${String(agg.affectedFiles)}/${String(scannedFiles)} files ` +
      `@ ${sha.slice(0, 8)} (${String(scanDurationMs)} ms)`,
    );
  } catch (err) {
    process.stderr.write(`FAILED: ${err.message}`);
    results.push({ pkg: lib.pkg, repo: `https://github.com/${lib.gh}`, error: err.message });
  }
}

const date = new Date().toISOString().slice(0, 10);
const outDir = join(ROOT, 'reports');
mkdirSync(outDir, { recursive: true });
const filterSuffix = LIBRARY_FILTER
  ? `-${LIBRARY_FILTER.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`
  : '';
const outFile = join(outDir, `ecosystem-scan-${date}${filterSuffix}.json`);
writeFileSync(
  outFile,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      scanner: {
        name: 'aria-reach',
        version: SCANNER_VERSION,
        rules: allRules.map(({ id, cls, defaultSeverity }) => ({ id, cls, defaultSeverity })),
      },
      aHat: A_HAT,
      results,
    },
    null,
    2,
  ),
);

console.log(`\n\n| Library | Downloads/wk | Findings | Errors | Warnings | Class I/II/III/IV | Affected/scanned files |`);
console.log(`|---|---|---|---|---|---|---|`);
for (const r of results) {
  if (r.error) {
    console.log(`| ${r.pkg} | — | scan failed | | | | |`);
    continue;
  }
  const c = r.byClass;
  console.log(
    `| ${r.pkg} | ${r.weeklyDownloads?.toLocaleString('en-US') ?? '—'} | ${r.total} | ${r.bySeverity.error ?? 0} | ${r.bySeverity.warning ?? 0} | ${c.I ?? 0}/${c.II ?? 0}/${c.III ?? 0}/${c.IV ?? 0} | ${r.affectedFiles}/${r.scannedFiles} |`,
  );
}
console.log(`\nJSON written to ${outFile}`);
