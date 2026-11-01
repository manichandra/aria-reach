import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { allRules, type Severity } from './rules.js';
import type { Finding } from './scanner.js';

export type FailOn = Severity | 'none';
export type RuleSetting = Severity | 'off';

export interface AriaReachConfig {
  configVersion?: 1;
  paths?: string[];
  exclude?: string[];
  failOn?: FailOn;
  rules?: Record<string, RuleSetting>;
}

const CONFIG_NAMES = ['.aria-reach.json', 'aria-reach.config.json'];
const FAIL_ON_VALUES = new Set<FailOn>(['error', 'warning', 'info', 'none']);
const RULE_SETTING_VALUES = new Set<RuleSetting>(['error', 'warning', 'info', 'off']);
const RULE_IDS = new Set(allRules.map((rule) => rule.id));

function requireStringArray(value: unknown, field: string): string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
    throw new Error(`Configuration "${field}" must be an array of strings.`);
  }
  return value;
}

function parseConfig(value: unknown, file: string): AriaReachConfig {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Configuration in ${file} must be a JSON object.`);
  }

  const input = value as Record<string, unknown>;
  const allowedFields = new Set(['configVersion', 'paths', 'exclude', 'failOn', 'rules']);
  for (const field of Object.keys(input)) {
    if (!allowedFields.has(field)) throw new Error(`Unknown configuration field "${field}" in ${file}.`);
  }

  const paths = requireStringArray(input.paths, 'paths');
  const exclude = requireStringArray(input.exclude, 'exclude');
  if (input.configVersion !== undefined && input.configVersion !== 1) {
    throw new Error('Configuration "configVersion" must be 1.');
  }
  const failOn = input.failOn;
  if (failOn !== undefined && (typeof failOn !== 'string' || !FAIL_ON_VALUES.has(failOn as FailOn))) {
    throw new Error('Configuration "failOn" must be one of: error, warning, info, none.');
  }

  let rules: Record<string, RuleSetting> | undefined;
  if (input.rules !== undefined) {
    if (input.rules === null || typeof input.rules !== 'object' || Array.isArray(input.rules)) {
      throw new Error('Configuration "rules" must be an object.');
    }
    rules = {};
    for (const [ruleId, setting] of Object.entries(input.rules as Record<string, unknown>)) {
      if (!RULE_IDS.has(ruleId)) throw new Error(`Unknown aria-reach rule "${ruleId}" in ${file}.`);
      if (typeof setting !== 'string' || !RULE_SETTING_VALUES.has(setting as RuleSetting)) {
        throw new Error(`Rule "${ruleId}" must be one of: error, warning, info, off.`);
      }
      rules[ruleId] = setting as RuleSetting;
    }
  }

  return {
    ...(input.configVersion === 1 ? { configVersion: 1 as const } : {}),
    ...(paths ? { paths } : {}),
    ...(exclude ? { exclude } : {}),
    ...(failOn ? { failOn: failOn as FailOn } : {}),
    ...(rules ? { rules } : {}),
  };
}

export function findConfigFile(cwd = process.cwd()): string | undefined {
  for (const name of CONFIG_NAMES) {
    const candidate = resolve(cwd, name);
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

export function loadConfig(configFile?: string, cwd = process.cwd()): AriaReachConfig {
  const file = configFile ? resolve(cwd, configFile) : findConfigFile(cwd);
  if (!file) return {};
  if (!existsSync(file)) throw new Error(`Configuration file not found: ${file}`);

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Unable to parse aria-reach configuration ${file}: ${detail}`);
  }
  return parseConfig(parsed, file);
}

export function applyRuleSettings(
  findings: Finding[],
  settings: Record<string, RuleSetting> = {},
): Finding[] {
  return findings.flatMap((finding) => {
    const setting = settings[finding.ruleId];
    if (setting === 'off') return [];
    if (!setting || setting === finding.severity) return [finding];
    return [{ ...finding, severity: setting }];
  });
}

export function shouldFail(findings: Finding[], failOn: FailOn): boolean {
  if (failOn === 'none') return false;
  const threshold = { error: 3, warning: 2, info: 1 }[failOn];
  return findings.some((finding) => ({ error: 3, warning: 2, info: 1 })[finding.severity] >= threshold);
}
