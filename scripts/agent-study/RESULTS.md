# Results: AI coding-assistant accessibility pilot (2026-12-23)

240 generated components; see `README.md` for the design.
Raw data: `runs/`; scored output: `results/` (`summary.md`, `findings.csv`, `summary.json`).

## Summary table

| Model | Condition | Framework | n | ≥1 aria-reach error | Any aria-reach error/warning | Any independent-linter finding | APG signal coverage |
|---|---|---|---:|---:|---:|---:|---:|
| Haiku | baseline | Angular | 20 | 1 | 2 | 3 | 95% |
| Haiku | baseline | React | 20 | 0 | 1 | 3 | 94% |
| Haiku | a11y | Angular | 20 | 0 | 0 | 4 | 98% |
| Haiku | a11y | React | 20 | 0 | 0 | 4 | 99% |
| Haiku | tool | Angular | 20 | 1* | 1* | 5 | 98% |
| Haiku | tool | React | 20 | 0 | 0 | 1 | 98% |
| Sonnet | baseline | Angular | 20 | 1 | 1 | 6 | 99% |
| Sonnet | baseline | React | 20 | 1 | 2 | 5 | 99% |
| Sonnet | a11y | Angular | 20 | 0 | 0 | 11 | 99% |
| Sonnet | a11y | React | 20 | 0 | 0 | 7 | 100% |
| Sonnet | tool | Angular | 20 | 0 | 0 | 6 | 99% |
| Sonnet | tool | React | 20 | 0 | 0 | 6 | 100% |

\* The grid-row check (below) was added after generation. The `tool`
agents ran an earlier build of aria-reach that lacked it, so they could not
have fixed this defect.

## Findings

1. **Assistants already attempt the ARIA patterns.** Even with no mention of
   accessibility, the expected roles, states and key handling were present
   in 94–99% of checklist items. Teams that stop importing component
   libraries in favour of generated widgets are not starting from zero ARIA.

2. **Defects that remain are contract-level, not omissions.** All four
   aria-reach errors in the generated code were confirmed by reading the source:
   - `aria-pressed` on date-picker day buttons, a selection context where
     `aria-selected` belongs (Class III). Seen in Sonnet baseline, in both
     frameworks.
   - A `div`-based `role="grid"` with `gridcell` children and no `row`
     (Class III). Seen in 3 Haiku date-pickers; 2 were detected, and the third
     was missed because its rows come from a `.map()` that a static scan
     treats as unknown.
   - The independent linter found one more of the same family:
     `aria-selected` on a `<button>` (Sonnet, a11y, React date-picker).
   The date picker is the widget that most often goes wrong: it is the most
   complex composite in the set.

3. **Checker in the loop fixed the defect it targets.** In both Sonnet `tool`
   runs, the agent reported that aria-reach flagged `aria-pressed` on the
   date-picker day buttons and that it moved the state to `aria-selected`.
   The same defect appears in both Sonnet baseline runs and in neither
   Sonnet `tool` output. This is n = 2 per arm: a case, not a statistic.

4. **An accessibility instruction helps about as much as the tool.** The
   `a11y` condition also produced zero aria-reach errors. Its independent-linter
   counts *rose* for Sonnet, because the a11y-instructed code adds
   APG-style keyboard handling on composite containers, which those linters flag.

5. **Most independent-linter findings are not defects.** Of the 93
   jsx-a11y / angular-eslint findings, 33 flag key handling placed on a
   composite container (tablist, menu, radiogroup, toolbar, grid), which the
   APG prescribes. Another 59 flag mouse conveniences that duplicate an
   existing keyboard path (backdrop click with Escape, clicking a label next
   to a focusable checkbox, option click in a listbox driven by
   `aria-activedescendant`). 1 is a real defect (finding 2). Raw counts
   from general-purpose linters overstate risk in generated widgets.

6. **The study also improved aria-reach.** It surfaced one false positive
   (an `svg` inside an `aria-hidden` ancestor) and one missing contract
   (grid → row). Both were fixed, with tests.

## Limitations

- **Single vendor, two models, one sample per cell.** No temperature
  control, no repeated draws, and no other assistants: results speak to
  current Claude models only.
- **Agents wrote 20 files in one context,** so later components may echo
  earlier ones. Generation ran inside Claude Code subagents, whose system
  prompt is not a bare model.
- **The `tool` prompt contained an invocation error** (it omitted the CLI's
  `scan` subcommand). All four agents noticed and ran `cli.js scan`, but two
  scanned in one batch rather than per file.
- **Static analysis cannot verify behaviour.** Focus management, real
  keyboard operation and screen-reader output were not tested. APG coverage
  is a presence heuristic. A runtime pass (Playwright + axe-core + scripted
  keyboard checks) and screen-reader testing are the next steps.
- **Rule changes after generation:** the grid-row check and the svg fix were
  made after seeing the outputs. They are reported here openly rather than
  folded silently into the baseline.
