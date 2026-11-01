# Ecosystem hardening

aria-reach is intended to be a high-precision component-library analyzer, not a
second copy of every application accessibility checker. Broad coverage comes
from combining three layers:

1. Versioned ARIA role/property metadata for generic validity checks.
2. aria-reach rules for defects that require component-library context.
3. Framework adapters that conservatively understand authoring syntax.

The goal is to understand every ARIA role, state, and property defined by the
supported specification while reporting only conclusions the selected analysis
mode can defend.

## Reproducible corpus

`npm run scan:ecosystem` scans the configured Angular, React, Vue, and Svelte
libraries. Each run:

- resolves and records the exact upstream commit;
- downloads an immutable source archive for that commit;
- excludes tests, fixtures, examples, and generated documentation;
- records scanner and rule-set versions;
- reports affected files separately from total files scanned; and
- caches only archives that completed extraction successfully.

Set `ARIA_REACH_SCAN_LIB` to a package or `owner/repository` value to reproduce
one target:

```bash
ARIA_REACH_SCAN_LIB='@openng/optimus-ui' npm run scan:ecosystem
```

An authoring format that aria-reach cannot parse must be recorded as unsupported,
not reported as clean.

## Rule promotion

A candidate rule moves through these stages:

1. `experimental`: available only when explicitly enabled.
2. `review`: non-blocking warning or information finding.
3. `recommended`: eligible to block CI at its documented severity.
4. `deprecated`: retained for a compatibility window before removal.

Before a rule becomes recommended:

- every error-severity result in the ecosystem corpus is manually adjudicated;
- confirmed and false-positive examples become small regression fixtures;
- React, Angular, Vue, and Svelte behavior is tested where applicable;
- dynamic or projected values suppress conclusions that static analysis cannot
  prove; and
- remediation guidance is checked against WAI-ARIA and WCAG sources.

New rules should enter existing installations as non-blocking. Promoting a rule
or changing its default severity belongs in a versioned ruleset so a tool
upgrade cannot silently create a new required check.

## Planned coverage

The next hardening layers are:

- SARIF output with stable result identity and GitHub code-scanning support;
- baselines that allow established repositories to block only new findings;
- specification-backed validation of role names, `aria-*` property names,
  allowed values, role support, and required states;
- TypeScript-AST extraction for Angular inline templates;
- adapters for Lit templates and other currently unsupported authoring forms;
- runtime rules for contracts that cannot be proven statically; and
- scheduled corpus scans that detect parser and precision regressions.

Generic ARIA validation should be sourced from maintained specification metadata
rather than a handwritten list. aria-reach-specific rules remain focused on
high-impact patterns that mature generic tools do not already cover well.
