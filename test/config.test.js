import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  applyRuleSettings,
  loadConfig,
  scanSource,
  shouldFail,
} from '../dist/index.js';
import { formatGithub } from '../dist/report.js';

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

function withTempConfig(value, callback) {
  const directory = mkdtempSync(join(tmpdir(), 'aria-reach-config-'));
  const file = join(directory, '.aria-reach.json');
  writeFileSync(file, JSON.stringify(value));
  try {
    return callback(file);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('loadConfig: reads paths, exclusions, failure policy, and rule settings', () => {
  withTempConfig(
    {
      configVersion: 1,
      paths: ['src'],
      exclude: ['**/*.spec.ts'],
      failOn: 'none',
      rules: { 'svg-decorative-aria-hidden': 'info' },
    },
    (file) => {
      assert.deepEqual(loadConfig(file), {
        configVersion: 1,
        paths: ['src'],
        exclude: ['**/*.spec.ts'],
        failOn: 'none',
        rules: { 'svg-decorative-aria-hidden': 'info' },
      });
    },
  );
});

test('loadConfig: rejects unknown fields and rule names', () => {
  withTempConfig({ surprise: true }, (file) => {
    assert.throws(() => loadConfig(file), /Unknown configuration field/);
  });
  withTempConfig({ rules: { typo: 'off' } }, (file) => {
    assert.throws(() => loadConfig(file), /Unknown aria-reach rule/);
  });
  withTempConfig({ configVersion: 2 }, (file) => {
    assert.throws(() => loadConfig(file), /configVersion/);
  });
});

test('applyRuleSettings: disables rules and overrides severity', () => {
  const findings = scanSource(
    '<svg></svg><div aria-live="assertive">Update</div>',
    'component.html',
  );
  const configured = applyRuleSettings(findings, {
    'svg-decorative-aria-hidden': 'off',
    'assertive-live-region-review': 'error',
  });

  assert.equal(configured.length, 1);
  assert.equal(configured[0].ruleId, 'assertive-live-region-review');
  assert.equal(configured[0].severity, 'error');
});

test('shouldFail: respects error, warning, info, and none thresholds', () => {
  const findings = scanSource('<svg></svg>', 'component.html');
  assert.equal(shouldFail(findings, 'error'), false);
  assert.equal(shouldFail(findings, 'warning'), true);
  assert.equal(shouldFail(findings, 'info'), true);
  assert.equal(shouldFail(findings, 'none'), false);
});

test('formatGithub: emits source annotations and escapes command data', () => {
  const output = formatGithub([
    {
      ruleId: 'example-rule',
      cls: 'III',
      severity: 'error',
      message: 'Invalid value: 50%,\nreview it',
      file: 'src/example.ts',
      line: 7,
      col: 4,
    },
  ]);

  assert.match(output, /^::error file=src\/example.ts,line=7,col=4,title=aria-reach%3A example-rule::/);
  assert.match(output, /Invalid value: 50%25,%0Areview it/);
});

test('CLI: config can make a scan report-only', () => {
  withTempConfig({ failOn: 'none' }, (file) => {
    const result = spawnSync(
      process.execPath,
      [cli, 'scan', fixture('bad.html'), '--config', file, '--format', 'github'],
      { encoding: 'utf8' },
    );

    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /::error file=/);
    assert.match(result.stdout, /aria-reach: 10 finding\(s\)/);
  });
});

test('CLI: command-line failure policy overrides configuration', () => {
  withTempConfig({ failOn: 'none' }, (file) => {
    const result = spawnSync(
      process.execPath,
      [cli, 'scan', fixture('bad.html'), '--config', file, '--fail-on', 'error'],
      { encoding: 'utf8' },
    );
    assert.equal(result.status, 1);
  });
});
