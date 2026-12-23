import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { allRules, scanPaths, toSarif } from '../dist/index.js';

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const mcp = fileURLToPath(new URL('../dist/mcp.js', import.meta.url));

test('SARIF: valid 2.1.0 shape, one result per finding, every rule described', () => {
  const findings = scanPaths([fixture('bad.html')]);
  const log = toSarif(findings, '0.0.0-test');
  assert.equal(log.version, '2.1.0');
  const run = log.runs[0];
  assert.equal(run.tool.driver.name, 'aria-reach');
  assert.equal(run.tool.driver.rules.length, allRules.length);
  for (const rule of run.tool.driver.rules) {
    assert.ok(rule.shortDescription.text.length > 10, `summary for ${rule.id}`);
    assert.ok(['error', 'warning', 'note'].includes(rule.defaultConfiguration.level));
  }
  assert.equal(run.results.length, findings.length);
  for (const r of run.results) {
    assert.equal(run.tool.driver.rules[r.ruleIndex].id, r.ruleId);
    const loc = r.locations[0].physicalLocation;
    assert.ok(!loc.artifactLocation.uri.startsWith('/'), 'uri is relative to %SRCROOT%');
    assert.ok(loc.region.startLine >= 1 && loc.region.startColumn >= 1);
  }
  assert.ok(run.results.some((r) => r.level === 'note'), 'info severity maps to note');
});

test('CLI: --format sarif prints parseable SARIF', () => {
  let out;
  try {
    out = execFileSync(process.execPath, [cli, 'scan', fixture('bad.html'), '--format', 'sarif', '--fail-on', 'none'], {
      encoding: 'utf8',
    });
  } catch (err) {
    out = err.stdout;
  }
  const log = JSON.parse(out);
  assert.equal(log.runs[0].results.length, scanPaths([fixture('bad.html')]).length);
});

function rpc(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [mcp], { stdio: ['pipe', 'pipe', 'inherit'] });
    let buf = '';
    const replies = [];
    const expected = messages.filter((m) => m.id !== undefined).length;
    child.stdout.on('data', (chunk) => {
      buf += chunk;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        replies.push(JSON.parse(buf.slice(0, nl)));
        buf = buf.slice(nl + 1);
        if (replies.length === expected) {
          child.kill();
          resolve(replies);
        }
      }
    });
    child.on('error', reject);
    for (const m of messages) child.stdin.write(`${JSON.stringify(m)}\n`);
    setTimeout(() => {
      child.kill();
      reject(new Error(`timeout; got ${replies.length} of ${expected} replies`));
    }, 5000);
  });
}

test('MCP: initialize, list tools, scan_source, error handling', async () => {
  const replies = await rpc([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'scan_source', arguments: { filename: 'x.html', source: '<div aria-live="assertive">Saved</div><span>›</span>' } } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'scan_source', arguments: { filename: 'x.html', source: '<button aria-label="Close">x</button>' } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'scan_paths', arguments: { paths: 'not-an-array' } } },
    { jsonrpc: '2.0', id: 6, method: 'no/such/method' },
    { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'list_rules', arguments: {} } },
  ]);
  const byId = Object.fromEntries(replies.map((r) => [r.id, r]));
  assert.equal(byId[1].result.protocolVersion, '2025-06-18');
  assert.equal(byId[1].result.serverInfo.name, 'aria-reach');
  assert.deepEqual(byId[2].result.tools.map((t) => t.name).sort(), ['library_reach', 'list_rules', 'scan_paths', 'scan_source']);
  const ids = byId[3].result.structuredContent.findings.map((f) => f.ruleId);
  assert.ok(ids.includes('assertive-live-region-review'));
  assert.ok(ids.includes('decorative-separator-aria-hidden'));
  assert.match(byId[4].result.content[0].text, /No ARIA anti-patterns/);
  assert.equal(byId[5].result.isError, true);
  assert.equal(byId[6].error.code, -32601);
  assert.equal(byId[7].result.structuredContent.rules.length, allRules.length);
});
