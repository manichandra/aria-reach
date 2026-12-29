import { EXPR_MARKER } from './template.js';

/**
 * Svelte component preprocessing: turn a .svelte file into HTML that parse5
 * can parse faithfully, preserving line numbers.
 *
 *  - <script>/<style> block *contents* are blanked (newlines kept).
 *  - In-tag `attr={expr}` becomes `attr="<EXPR_MARKER>"`, which
 *    ElementInfo.addAttr classifies as a binding — present, value unknowable.
 *    A bare name (`{errorId}`) keeps its text after the marker.
 *  - In-tag `{...rest}` spreads become `data-aria-reach-spread` (ElementInfo
 *    spread flag is set by parseTemplate consumers via that attribute name —
 *    see scanner.ts).
 *  - In-tag shorthand `{name}` becomes `name="⁢name⁢"` (a binding).
 *  - Self-closing non-void tags (`<Foo />`, `<span/>`) are expanded to
 *    `<Foo></Foo>` so parse5 does not fold following siblings into them.
 *  - `{#if}`/`{#each}`/`{:else}`/`{/if}` control blocks live in text position;
 *    parse5 treats them as text, which no rule matches. Left as-is.
 *
 * Svelte event/binding attribute *names* (`on:click`, `bind:value`,
 * `class:active`) are handled by normalizeAttrName in template.ts.
 */

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

export const SPREAD_ATTR = 'data-aria-reach-spread';

/** Replace every character except newlines with spaces (keeps lines/columns stable). */
function blank(s: string): string {
  return s.replace(/[^\n]/g, ' ');
}

function blankBlocks(source: string, tag: 'script' | 'style'): string {
  const re = new RegExp(`(<${tag}[^>]*>)([\\s\\S]*?)(</${tag}>)`, 'gi');
  return source.replace(re, (_m, open: string, body: string, close: string) => open + blank(body) + close);
}

/** Find the end of a balanced `{...}` starting at `start` (which points at '{'). */
function braceEnd(s: string, start: number): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function preprocessSvelte(source: string): string {
  let s = blankBlocks(blankBlocks(source, 'script'), 'style');

  // Walk tags: rewrite in-tag brace expressions and expand self-closing tags.
  let out = '';
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    if (lt === -1) {
      out += s.slice(i);
      break;
    }
    const tagMatch = /^<([A-Za-z][A-Za-z0-9:.-]*)/.exec(s.slice(lt));
    if (!tagMatch) {
      out += s.slice(i, lt + 1);
      i = lt + 1;
      continue;
    }
    out += s.slice(i, lt);
    const tagName = tagMatch[1];

    // Scan the tag to its closing '>', rewriting brace expressions.
    let j = lt;
    let tagText = '';
    let quote: string | null = null;
    while (j < s.length) {
      const c = s[j];
      if (quote) {
        tagText += c;
        if (c === quote) quote = null;
        j++;
        continue;
      }
      if (c === '"' || c === "'") {
        quote = c;
        tagText += c;
        j++;
        continue;
      }
      if (c === '{') {
        const end = braceEnd(s, j);
        if (end === -1) {
          tagText += c;
          j++;
          continue;
        }
        const inner = s.slice(j + 1, end).trim();
        const nl = blank(s.slice(j, end + 1)); // blanked original — same length, newlines kept
        // Replace the braces with `repl`, padding to the original length when
        // possible and always keeping every newline the original had.
        const fit = (repl: string): string =>
          repl + nl.slice(0, repl.length).replace(/[^\n]/g, '') + nl.slice(repl.length);
        if (inner.startsWith('...')) {
          tagText += fit(SPREAD_ATTR);
        } else if (tagText.endsWith('=')) {
          // attr={expr}. A bare name is kept (unquoted, so it still fits the
          // original width) because rules read hints from it, e.g. id={errorId}.
          tagText += fit(/^[\w$.]+$/.test(inner) ? `${EXPR_MARKER}${inner}` : `"${EXPR_MARKER}"`);
        } else if (/^[A-Za-z][\w-]*$/.test(inner)) {
          // shorthand {name}
          tagText += fit(`${inner.toLowerCase()}="${EXPR_MARKER}"`);
        } else {
          tagText += nl;
        }
        j = end + 1;
        continue;
      }
      if (c === '>') {
        tagText += c;
        j++;
        break;
      }
      tagText += c;
      j++;
    }

    // Expand self-closing non-void tags.
    if (/\/>$/.test(tagText.trim()) && !VOID_TAGS.has(tagName.toLowerCase())) {
      tagText = tagText.replace(/\/>$/, `></${tagName}>`);
    }
    out += tagText;
    i = j;
  }
  return out;
}
