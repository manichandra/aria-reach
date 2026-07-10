/**
 * Vue SFC extraction: pull the top-level <template> block out of a .vue file
 * (line offset preserved) and scan it as HTML. Vue binding syntax
 * (`:aria-selected`, `v-bind:`, `@submit`, `v-on:`, `v-if`, …) is normalized
 * by normalizeAttrName in template.ts.
 */
export function extractVueTemplate(source: string): { template: string; lineOffset: number } | null {
  const open = source.match(/^[ \t]*<template(\s[^>]*)?>/m);
  if (!open || open.index === undefined) return null;
  // Non-HTML template languages (lang="pug") can't go through parse5.
  if (open[1] && /lang\s*=\s*["'](?!html)/.test(open[1])) return null;

  const contentStart = open.index + open[0].length;
  const close = source.lastIndexOf('</template>');
  if (close <= contentStart) return null;

  return {
    template: source.slice(contentStart, close),
    lineOffset: source.slice(0, contentStart).split('\n').length - 1,
  };
}
