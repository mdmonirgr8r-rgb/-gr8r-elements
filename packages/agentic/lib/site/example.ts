/** Turns a demo and a set of values into code that a reader can paste. Runs in Node only: in the generator, in the site's API, and in tests. */
import { format } from 'prettier';
import ts from 'typescript-5';

export interface Example {
  body: string;
  block: boolean;
  imports: Record<string, { from: string; type: boolean }>;
  data: Record<string, { text: string; uses: string[] }>;
  /** "Component.prop" whose default is true, so that false has to be written. */ on: string[];
}
export const names = (n: ts.Node) => {
  const s = new Set<string>();
  const go = (x: ts.Node) => {
    const p = x.parent as ts.Node | undefined;
    if (
      ts.isIdentifier(x) &&
      !(
        p &&
        ((ts.isPropertyAssignment(p) && p.name === x) ||
          (ts.isPropertyAccessExpression(p) && p.name === x) ||
          ts.isJsxAttribute(p) ||
          (ts.isPropertySignature(p) && p.name === x))
      )
    )
      s.add(x.text);
    ts.forEachChild(x, go);
  };
  go(n);
  return s;
};
const FREE = new Set(['v', 'Math', 'String', 'Number', 'undefined']);

export async function exampleCode(ex: Example, values: Record<string, unknown>): Promise<string> {
  const src = ex.block ? `const X = () => {\n${ex.body}\n};` : `const X = () => (${ex.body});`,
    sf = ts.createSourceFile('x.tsx', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  /* Pure: made only of settings and literals. */
  const pure = (n: ts.Node): boolean => {
    let sees = false,
      ok = true;
    const go = (x: ts.Node) => {
      if (
        ts.isJsxElement(x) ||
        ts.isJsxSelfClosingElement(x) ||
        ts.isJsxFragment(x) ||
        ts.isArrowFunction(x) ||
        ts.isObjectLiteralExpression(x) ||
        ts.isArrayLiteralExpression(x)
      )
        ok = false;
      if (ts.isIdentifier(x) && !(ts.isPropertyAccessExpression(x.parent) && x.parent.name === x)) {
        if (x.text === 'v') sees = true;
        if (!FREE.has(x.text)) ok = false;
      }
      if (ok) ts.forEachChild(x, go);
    };
    go(n);
    return ok && sees;
  };
  const run = (n: ts.Node) =>
    new Function(
      'v',
      `return (${ts
        .transpile(`(${n.getText(sf)})`, { target: ts.ScriptTarget.ES2022 })
        .trim()
        .replace(/;$/, '')})`,
    )(values) as unknown;
  const lit = (x: unknown) => (x === undefined ? 'undefined' : JSON.stringify(x));
  const emit = (n: ts.Node): string => {
    if (ts.isJsxAttribute(n) && n.initializer && ts.isJsxExpression(n.initializer) && n.initializer.expression) {
      const e = n.initializer.expression,
        name = n.name.getText(sf);
      const v = pure(e)
        ? run(e)
        : ts.isConditionalExpression(e) &&
            pure(e.condition) &&
            (run(e.condition) ? e.whenTrue : e.whenFalse).getText(sf) === 'undefined'
          ? undefined
          : n;
      if (v !== n) {
        const tag = (n.parent.parent as ts.JsxOpeningLikeElement).tagName.getText(sf);
        if (v === undefined || (v === false && !ex.on.includes(`${tag}.${name}`))) return '';
        return v === true
          ? name
          : typeof v === 'string' && !/["\n\\&]/.test(v)
            ? `${name}="${v}"`
            : `${name}={${lit(v)}}`;
      }
    }
    if (ts.isJsxExpression(n) && n.expression && !ts.isJsxAttribute(n.parent) && pure(n.expression)) {
      const v = run(n.expression);
      return typeof v === 'string'
        ? /[{}<>&\n]|^\s|\s$/.test(v)
          ? `{${lit(v)}}`
          : v
        : v === undefined || typeof v === 'boolean'
          ? ''
          : String(v);
    }
    if (ts.isShorthandPropertyAssignment(n)) return n.getText(sf);
    if (ts.isPropertyAssignment(n) && pure(n.initializer) && run(n.initializer) === undefined)
      return `${n.name.getText(sf)}: undefined`;
    if (ts.isExpression(n) && !ts.isIdentifier(n) && !ts.isParenthesizedExpression(n) && pure(n)) return lit(run(n));
    if (ts.isConditionalExpression(n) && pure(n.condition)) return emit(run(n.condition) ? n.whenTrue : n.whenFalse);
    if (ts.isElementAccessExpression(n) && ts.isObjectLiteralExpression(n.expression) && pure(n.argumentExpression)) {
      const k = String(run(n.argumentExpression));
      for (const p of n.expression.properties) {
        if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === k)
          return emit(p.initializer);
        if (ts.isShorthandPropertyAssignment(p) && p.name.text === k) return k;
      }
    }
    let out = '',
      at = n.getStart(sf);
    n.forEachChild((c) => {
      const s = c.getStart(sf);
      if (s < at) return;
      out += src.slice(at, s) + emit(c);
      at = c.end;
    });
    return out + src.slice(at, n.end);
  };
  const fn = (sf.statements[0] as ts.VariableStatement).declarationList.declarations[0].initializer as ts.ArrowFunction;
  let body = ex.block ? emit(fn.body) : `{ return (${emit((fn.body as ts.ParenthesizedExpression).expression)}); }`;
  body = body
    .replace(/,?\s*\w+: undefined(?=\s*[,}])/g, '')
    .replace(/\.\.\.\(?\[\]\)?,?/g, '')
    .replace(/\{\s*,/g, '{')
    .replace(/ as const\b/g, (m, i: number) => (/status: ["'][a-z]+["']$/.test(body.slice(0, i)) ? m : m));
  const used = names(
      ts.createSourceFile('y.tsx', `const X = () => ${body};`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX),
    ),
    order: string[] = [];
  const pull = (n: string) => {
    const d = ex.data[n];
    if (!d || order.includes(n)) return;
    for (const u of d.uses) {
      used.add(u);
      if (u !== n) pull(u);
    }
    order.push(n);
  };
  for (const n of [...used]) pull(n);
  const by = new Map<string, string[]>();
  for (const [n, i] of Object.entries(ex.imports))
    if (used.has(n)) by.set(i.from, [...(by.get(i.from) ?? []), i.type ? `type ${n}` : n]);
  const imports = [...by]
    .sort(([a], [b]) => Number(a.startsWith('@/')) - Number(b.startsWith('@/')) || a.localeCompare(b))
    .map(
      ([f, l]) =>
        `import { ${l.sort((a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''))).join(', ')} } from '${f}';`,
    );
  return format(
    `'use client';\n${imports.join('\n')}\n\n${order.map((n) => ex.data[n].text).join('\n\n')}\n\nexport default function Example() ${body}`,
    { parser: 'typescript', singleQuote: true, printWidth: 90 },
  );
}
