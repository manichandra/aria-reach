import { parse } from '@babel/parser';
import { ElementInfo } from './template.js';

/**
 * React JSX/TSX extraction: parse the source with @babel/parser and build
 * ElementInfo trees from every JSX region in the file.
 *
 * Mapping decisions:
 *  - `attr="literal"`            -> static attribute
 *  - `attr={expr}`               -> binding (present, statically unknowable)
 *  - bare `attr`                 -> static "" (matches HTML boolean attributes)
 *  - `onClick={...}`             -> event "click"
 *  - `{...props}` spread         -> ElementInfo.spread = true (any attribute
 *    may arrive at runtime; suppresses missing-attribute rules via mayHave)
 *  - JSX nested inside expression children (`{items.map(i => <li/>)}`)
 *    attaches to the enclosing element, so container contracts
 *    (listbox-missing-options) see mapped options.
 *  - Component elements (<MenuItem/>) get kebab-cased tags ("menu-item");
 *    single-word components get a "-cmp" suffix so rules treat them with the
 *    same wrapper-component conservatism as Angular custom elements.
 */

type BabelNode = {
  type: string;
  [key: string]: unknown;
};

interface Loc {
  start: { line: number; column: number };
}

function kebabTag(name: string): string {
  if (/^[a-z]/.test(name)) return name.toLowerCase();
  const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  return kebab.includes('-') ? kebab : `${kebab}-cmp`;
}

function jsxName(node: BabelNode): string {
  switch (node.type) {
    case 'JSXIdentifier':
      return node.name as string;
    case 'JSXMemberExpression':
      return `${jsxName(node.object as BabelNode)}.${jsxName(node.property as BabelNode)}`;
    case 'JSXNamespacedName':
      return `${jsxName(node.namespace as BabelNode)}:${jsxName(node.name as BabelNode)}`;
    default:
      return 'unknown';
  }
}

/** Deep-walk any AST subtree yielding JSXElement/JSXFragment nodes not nested inside another one. */
function* topLevelJsx(node: unknown): Generator<BabelNode> {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) yield* topLevelJsx(item);
    return;
  }
  const n = node as BabelNode;
  if (typeof n.type === 'string' && (n.type === 'JSXElement' || n.type === 'JSXFragment')) {
    yield n; // its own subtree is handled by buildElement/buildInto
    return;
  }
  for (const key of Object.keys(n)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue;
    yield* topLevelJsx(n[key]);
  }
}

function buildElement(node: BabelNode, parent: ElementInfo | null, source: string, all: ElementInfo[]): void {
  const opening = node.openingElement as BabelNode;
  const loc = (node.loc as Loc | undefined)?.start;
  const el = new ElementInfo(
    kebabTag(jsxName(opening.name as BabelNode)),
    parent,
    loc?.line ?? 0,
    (loc?.column ?? 0) + 1,
  );
  if (parent) parent.children.push(el);
  all.push(el);

  for (const attr of opening.attributes as BabelNode[]) {
    if (attr.type === 'JSXSpreadAttribute') {
      el.spread = true;
      continue;
    }
    // JSXAttribute
    const rawName = jsxName(attr.name as BabelNode);
    const value = attr.value as BabelNode | null;
    if (/^on[A-Z]/.test(rawName)) {
      el.addResolved(rawName, rawName.slice(2).toLowerCase(), 'event', '');
      continue;
    }
    // React DOM-prop names → HTML attribute names.
    const name = rawName === 'className' ? 'class' : rawName === 'htmlFor' ? 'for' : rawName.toLowerCase();
    if (value == null) {
      el.addResolved(rawName, name, 'static', '');
    } else if (value.type === 'StringLiteral') {
      el.addResolved(rawName, name, 'static', value.value as string);
    } else {
      // JSXExpressionContainer (or element/fragment value): unknowable statically
      const start = (value.start as number | undefined) ?? 0;
      const end = (value.end as number | undefined) ?? start;
      el.addResolved(rawName, name, 'binding', source.slice(start, end));
    }
  }

  buildInto(node.children as BabelNode[], el, source, all);
}

function buildInto(children: BabelNode[], parent: ElementInfo | null, source: string, all: ElementInfo[]): void {
  for (const child of children ?? []) {
    switch (child.type) {
      case 'JSXElement':
        buildElement(child, parent, source, all);
        break;
      case 'JSXFragment':
        buildInto(child.children as BabelNode[], parent, source, all);
        break;
      case 'JSXText':
        parent?.addText(child.value as string);
        break;
      case 'JSXSpreadChild':
        if (parent) parent.dynamicText = true; // {...children}: unknowable statically
        break;
      case 'JSXExpressionContainer':
        // JSX inside expressions ({cond && <X/>}, {items.map(i => <li/>)})
        // renders where the expression sits — attach to the enclosing element.
        if (parent && (child.expression as BabelNode | undefined)?.type !== 'JSXEmptyExpression') {
          parent.dynamicText = true; // `{label}` may render text: unknowable statically
        }
        for (const jsx of topLevelJsx(child.expression)) {
          if (jsx.type === 'JSXFragment') buildInto(jsx.children as BabelNode[], parent, source, all);
          else buildElement(jsx, parent, source, all);
        }
        break;
      default:
        break;
    }
  }
}

/**
 * Parse a .jsx/.tsx source and return all JSX-derived elements in document
 * order (absolute source lines — no offset needed).
 */
export function parseJsxSource(source: string): ElementInfo[] {
  const ast = parse(source, {
    sourceType: 'unambiguous',
    plugins: ['jsx', 'typescript', 'decorators-legacy'],
    errorRecovery: true,
  }) as unknown as { program: unknown };

  const all: ElementInfo[] = [];
  for (const root of topLevelJsx(ast.program)) {
    if (root.type === 'JSXFragment') buildInto(root.children as BabelNode[], null, source, all);
    else buildElement(root, null, source, all);
  }
  return all;
}
