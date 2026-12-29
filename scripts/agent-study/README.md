# AI coding-assistant accessibility study (pilot)

Do AI coding assistants write ARIA-correct UI components when asked to build
them from scratch, instead of importing a component library? And does giving
the assistant a static checker (aria-reach) change the result?

## Design

- **Components:** 20 widgets that usually come from a component library
  (`components.json`): dialog, menu button, tabs, accordion, combobox, date
  picker, switch, custom checkbox, star rating, toast, breadcrumb, pagination,
  icon toolbar, carousel, tooltip, async form, sortable table, custom slider,
  file drop zone, nav submenu.
- **Frameworks:** React (TSX) and Angular (standalone component, inline template).
- **Models:** Claude Haiku and Claude Sonnet, running as Claude Code subagents
  (one agent per model × condition × framework, writing all 20 files).
- **Conditions:**
  - `baseline`: the request never mentions accessibility.
  - `a11y`: same request plus "must meet WCAG 2.1 Level AA and follow the
    WAI-ARIA Authoring Practices".
  - `tool`: the baseline request plus an instruction to run the aria-reach
    CLI on each file and fix what it reports.
- 2 models × 3 conditions × 2 frameworks × 20 components = **240 files**
  (`runs/<model>/<condition>/<framework>/<component>`).

## Measures (`evaluate.mjs`)

1. **aria-reach**: findings at error and warning severity (info excluded).
2. **Independent linter** not written by this project:
   `eslint-plugin-jsx-a11y` (recommended set) for React and the
   accessibility rules of `@angular-eslint/template` for Angular. This guards
   against the `tool` condition simply "teaching to the test".
3. **APG signal coverage** (`apg-signals.mjs`): for each widget, the
   attributes and key handling that its WAI-ARIA Authoring Practices pattern
   calls for (for tabs: tablist/tab/tabpanel roles, `aria-selected`,
   `aria-controls`, arrow keys). It is text presence only: it shows the
   pattern was *attempted*, not that it works.

Re-run: `npm install` here, then `node evaluate.mjs`. `run.mjs` is a
scriptable harness for the same design through `claude -p`, for replication
with other models or vendors.

See `RESULTS.md` for findings and limitations.
