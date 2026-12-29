# aria-reach

Static analyzer for **ARIA anti-patterns in shared component libraries**, with npm **reach scoring** to prioritize the fixes that help the most assistive-technology users.

Most accessibility checkers audit *applications*. `aria-reach` targets the layer above them: the shared component libraries (UI kits, editors, media players, form frameworks) whose ARIA defects can propagate into downstream applications. A confirmed upstream fix can benefit many consumers as they adopt the corrected release — so that is where audit effort can pay off most.

`aria-reach` is the reference implementation of the four-class ARIA anti-pattern taxonomy from the paper *"ARIA Anti-Patterns in Shared Component Libraries: A Taxonomy and Force-Multiplied Remediation Strategy for Screen Reader Accessibility"* (in preparation; preprint link forthcoming). Each rule is grounded in a real upstream contribution to a major library.

**[Try the live browser demo](https://manichandra.github.io/aria-reach/)** — scan a seeded page and inspect each finding without installing anything.

## Install

```bash
npm install -g aria-reach   # or: npx aria-reach ...
```

**Build from source** (for contributors):
```bash
git clone https://github.com/manichandra/aria-reach.git
cd aria-reach && npm install && npm run build
node dist/cli.js scan src/
```

**New here? Follow the worked example in [GETTING_STARTED.md](GETTING_STARTED.md).**

## Scan templates for anti-patterns

```bash
aria-reach scan src/                  # .html/.htm + inline Angular templates in .ts/.js
aria-reach scan src/ --json           # machine-readable output
aria-reach scan src/ --format github  # GitHub Actions annotations
aria-reach scan src/ --format sarif > aria-reach.sarif  # SARIF 2.1.0
```

Exit code is `1` when any error-severity finding is reported, so it can gate CI.

### Configure a scan

aria-reach automatically loads `.aria-reach.json` or `aria-reach.config.json`
from the working directory:

```json
{
  "configVersion": 1,
  "paths": ["packages/components/src"],
  "exclude": ["**/*.spec.ts", "**/fixtures/**"],
  "failOn": "none",
  "rules": {
    "svg-decorative-aria-hidden": "info",
    "ngsubmit-await-async-validators": "off"
  }
}
```

`configVersion` protects the configuration contract as aria-reach evolves.
`failOn` accepts `error`, `warning`, `info`, or `none`. A rule may be disabled
with `off` or assigned a project-specific severity. Command-line `--exclude`
values are added to configuration exclusions, while `--fail-on` overrides the
configured threshold.

### Use in CI (GitHub Action)

```yaml
# .github/workflows/accessibility.yml
name: accessibility
on: [push, pull_request]
jobs:
  aria-reach:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: manichandra/aria-reach@v0.3.1
        with:
          path: src          # omit when config contains "paths"
          # config: .aria-reach.json
          # exclude: |
          #   **/*.spec.ts
          #   **/fixtures/**
          # fail-on: none      # report-only; config is used when omitted
```

The Action runs the scanner shipped in the referenced Action revision and
emits file/line annotations. Pin the Action to a release or full commit SHA for
reproducible CI. By default the job fails on error-severity findings; set
`fail-on: none` in the workflow or configuration for a report-only rollout.
GitHub-hosted runners already include Node ≥ 18.

Angular binding syntax is understood: `[attr.aria-hidden]="expr"` counts as the attribute being handled, and statically-unknowable bound values are never false-flagged. Inline component templates (`template: \`…\``) are extracted from `.ts`/`.js` sources with line numbers mapped back to the source file — scanning PrimeNG's real library source yields 144 findings across 41 component files (June 2026 rule set). A July 2026 cross-ecosystem scan of **16 UI libraries across Angular, React, Vue, and Svelte** (~13.9M combined weekly downloads) surfaced 234 review candidates, with every error-severity finding hand-verified and taken upstream. See [Ecosystem hardening](docs/ECOSYSTEM_HARDENING.md) for the reproducibility and rule-promotion process.

### SARIF output (code scanning and IDEs)

`--format sarif` writes a SARIF 2.1.0 log. Upload it to GitHub code scanning
so findings show up in the Security tab and on pull requests, or open it in an
IDE SARIF viewer:

```yaml
- run: npx aria-reach scan src/ --format sarif --fail-on none > aria-reach.sarif
- uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: aria-reach.sarif
```

## Use from AI coding agents (MCP server)

`aria-reach-mcp` is a Model Context Protocol server (stdio transport, no extra
dependencies). It lets an AI coding agent check the UI code it writes for ARIA
anti-patterns before committing it. Tools: `scan_source` (scan code passed as
text), `scan_paths`, `list_rules` and `library_reach`.

Claude Code:

```bash
claude mcp add aria-reach -- npx -y -p aria-reach aria-reach-mcp
```

Other MCP clients (Cursor, VS Code, Claude Desktop) use the same command in
their server configuration:

```json
{ "mcpServers": { "aria-reach": { "command": "npx", "args": ["-y", "-p", "aria-reach", "aria-reach-mcp"] } } }
```

## Scan any live page — runtime mode (framework-agnostic)

The runtime-detectable rules (Classes I–III) run against the rendered DOM of **any** app (React, Vue, Angular, vanilla — at runtime it's all DOM). When a finding or one of its ancestors has a recognized DOM fingerprint, it is labeled with a **likely** origin — 30+ libraries are recognized (v0.1.3), via class/tag prefixes (e.g. Angular Material, PrimeNG, Quill, USWDS, MUI, Ionic, AG Grid, Carbon, TinyMCE) and `data-*` attribute markers for headless libraries (Bootstrap 5, Radix UI, Headless UI, Reach UI, Slate). Attribution is heuristic and requires confirmation before proposing an upstream fix. The Angular-specific Class IV rule remains static-only because event bindings are compiled away at runtime.

- **Console snippet:** paste `dist/aria-reach.browser.js` (built via `npm run build:browser`) into any DevTools console → grouped report + `window.ariaReach.scan()/.report()/.summary()`. Works in Chrome, Edge, Firefox, and Safari.
- **Browser extension:** `npm run build:ext`, then load [browser-extension/](browser-extension/) unpacked in Chrome; Safari via Xcode's `safari-web-extension-converter`. See [browser-extension/README.md](browser-extension/README.md).

## The four anti-pattern classes

| Class | Anti-pattern | WCAG / ARIA | Grounding contribution |
|---|---|---|---|
| **I** | Decorative Noise Injection — separators/icons exposed to the accessibility tree | SC 1.1.1, 4.1.2 | PrimeNG breadcrumb separators ([primefaces/primeng#19568](https://github.com/primefaces/primeng/pull/19568)) |
| **II** | Live Region Urgency Miscalibration — `assertive` where `polite` belongs | SC 4.1.3 | Video.js description tracks ([videojs/video.js#9178](https://github.com/videojs/video.js/pull/9178)) |
| **III** | Widget Role Contract Violations — wrong/incomplete role, state, or property | SC 4.1.2, WAI-ARIA APG | Quill listbox pattern ([slab/quill#4807](https://github.com/slab/quill/pull/4807)), Angular Material calendar `aria-pressed`→`aria-selected` ([angular/components#33235](https://github.com/angular/components/pull/33235)) |
| **IV** | Async State Desynchronization — submission outruns async validation | SC 3.3.1, 3.3.4 | Angular Forms `awaitAsyncValidators` ([angular/angular#68661](https://github.com/angular/angular/pull/68661)) |

### Rules

| Rule | Class | Default severity |
|---|---|---|
| `decorative-separator-aria-hidden` | I | error / warning |
| `svg-decorative-aria-hidden` | I | warning |
| `assertive-live-region-review` | II | warning / info |
| `listbox-missing-options` | III | error |
| `option-missing-aria-selected` | III | error |
| `aria-pressed-in-selection-context` | III | error |
| `haspopup-missing-aria-expanded` | III | warning |
| `ngsubmit-await-async-validators` | IV | info |
| `required-aria-state` | III | error |
| `tab-missing-aria-selected` | III | warning |
| `required-owned-elements` | III | error |
| `role-accessible-name-missing` | III | warning |
| `control-name-missing` | III | error |
| `aria-hidden-focusable` | I | error |
| `invalid-aria-attribute` | III | error |
| `invalid-role` | III | warning |

The last eight are general ARIA contract rules, added in 0.3.0 so that the
scanner is useful on code an AI assistant has just written, not only on
shared libraries. They stay quiet whenever a template cannot be read
statically: an element that receives a spread or `v-bind="obj"`, a role
placed on a framework component, a directive that may render content, or
children produced by an expression are treated as unknown, not as errors.

## Reach scoring (Library Reach Index)

Quantify how far an upstream fix travels before you spend review effort:

```bash
aria-reach reach primeng quill video.js @angular/forms @angular/material
```

```
Library Reach Index (LRI = weekly downloads x A-hat)

package                 downloads/week   A-hat   LRI (est. deployments)
primeng                      2,012,345     0.1                  201,234
...
```

`LRI(L) = Dw(L) × Â(L)` — weekly npm downloads times an estimated deployments-per-download coefficient (`--a-hat`, default `0.1`). The LRI is an order-of-magnitude **prioritization instrument**, not a precise measurement: libraries with high LRI are the highest-leverage targets for upstream accessibility contribution.

## Library API

```js
import { scanPaths, scanSource, reach } from 'aria-reach';

const findings = scanPaths(['src/']);            // Finding[]
const inline = scanSource('<span>›</span>', 'x.html');
const rows = await reach(['primeng'], 0.1);      // ReachRow[]
```

## Limitations (read this)

Static analysis sees annotated-but-wrong patterns; it cannot prove a custom widget *lacking all semantics* is interactive, cannot evaluate bound expressions, and cannot replace runtime checkers (axe-core) or manual screen-reader testing (NVDA/JAWS/VoiceOver). Class IV detection is a heuristic: it flags the *opportunity* for desynchronization, not a proven defect. Use `aria-reach` as the library-layer complement to — never a substitute for — application-layer audits and AT testing.

## Framework support

| Surface | Static CLI | Runtime (snippet/extension) |
|---|---|---|
| Plain HTML | ✅ | ✅ |
| Angular templates (external + inline, binding syntax) | ✅ | ✅ (rendered) |
| React (`.jsx`/`.tsx`, incl. mapped children + spread props) | ✅ v0.1.3 | ✅ (rendered DOM) |
| Vue SFC (`.vue` `<template>`, `:bind`/`@event` syntax) | ✅ v0.1.3 | ✅ (rendered DOM) |
| Svelte (`.svelte`, `{expr}`/`on:`/`bind:` syntax) | ✅ v0.1.3 | ✅ (rendered DOM) |
| Any page in a browser | — | ✅ |

The taxonomy is framework-agnostic (two of the five grounding case studies — Video.js and Quill — are vanilla JS). Static scanning is conservative where a framework makes attributes statically unknowable: bound values are never false-flagged, options rendered inside expression children (`{items.map(...)}`, `{#each}`) still satisfy container contracts, and spread props (`{...rest}`) suppress missing-attribute findings rather than guessing.

## Roadmap

- Chrome DevTools panel (inspect-element integration; Safari lacks the devtools WebExtensions API, so Safari keeps the popup)
- Dependency-graph propagation: enumerate downstream consumers affected by a library-level finding ("npm audit for accessibility")
- Class IV control-flow analysis of TypeScript component sources (async validator registration vs. submit paths)

## Author & citation

Manichandra Sajjanapu — personal open-source project; not affiliated with or representing any employer. MIT licensed. Contributions welcome.

If you use `aria-reach` in research, cite the Zenodo archive: [doi.org/10.5281/zenodo.20681179](https://doi.org/10.5281/zenodo.20681179) (concept DOI, always resolves to the latest version).
