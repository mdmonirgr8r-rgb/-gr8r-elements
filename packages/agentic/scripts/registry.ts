/** Reads the components and writes generated/registry.json: props, dependencies, states, example code and source.
 *  npx tsx scripts/registry.ts           writes
 *  npx tsx scripts/registry.ts --check   fails when the file is out of date */
import './ts5';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { withDefaultConfig } from 'react-docgen-typescript';
import { format } from 'prettier';
import ts from 'typescript-5';
import { CATEGORIES, entries, NOTES, VERSION } from '../catalog/index';
import { compositions } from '../catalog/compositions';
import { defaults, type Demo } from '../demos/kit';
import { exampleCode, names, type Example } from '../lib/site/example';
import { css } from './tokens';

const read = (f: string) => readFileSync(f, 'utf8'),
  pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
const uiFiles = readdirSync('components/gr8r')
    .filter((f) => f.endsWith('.tsx'))
    .sort(),
  libFiles = readdirSync('lib/gr8r')
    .filter((f) => f.endsWith('.ts'))
    .sort();
const files: Record<string, string> = Object.fromEntries(
  [...uiFiles.map((f) => `components/gr8r/${f}`), ...libFiles.map((f) => `lib/gr8r/${f}`)].map((f) => [f, read(f)]),
);

/* Dependencies come from the import lines. */
const npmOf = (m: string) => (m.startsWith('@') ? m.split('/').slice(0, 2).join('/') : m.split('/')[0]);
const deps = (path: string) => {
  const local = new Set<string>(),
    npm = new Set<string>();
  for (const m of files[path].matchAll(/(?:from|import)\s+'([^']+)'/g)) {
    const f = /^@\/(components|lib)\/gr8r\/(.+)$/.exec(m[1]),
      rel = /^\.\/(.+)$/.exec(m[1]);
    if (f) local.add(f[1] === 'lib' ? `lib/gr8r/${f[2]}.ts` : `components/gr8r/${f[2]}.tsx`);
    else if (rel) local.add(path.replace(/[^/]+$/, `${rel[1]}.ts`));
    else if (!/^(react|react-dom)(\/|$)/.test(m[1])) npm.add(npmOf(m[1]));
  }
  for (const l of local) if (!files[l]) throw new Error(`${path} imports ${l}, which does not exist`);
  for (const n of npm) if (!pkg.dependencies[n]) throw new Error(`${path} uses ${n}, which is not a dependency`);
  return { local: [...local].sort(), npm: [...npm].sort() };
};
const unit = (path: string) => (path.startsWith('lib/') ? `lib-${path.slice(9, -3)}` : path.slice(16, -4));

/* Props come from the TypeScript types. */
const parser = withDefaultConfig({
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (p) => !p.parent || !/node_modules/.test(p.parent.fileName),
});
export interface Prop {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
}
const docs = new Map<string, { props: Prop[]; description: string }>();
for (const d of parser.parse(uiFiles.map((f) => `components/gr8r/${f}`)))
  docs.set(d.displayName, {
    description: d.description,
    props: Object.values(d.props)
      .map((p) => {
        const v = p.type.value as { value: string }[] | undefined;
        return {
          name: p.name,
          type:
            p.type.name === 'enum' && v && v.length <= 14
              ? v.map((x) => x.value).join(' | ')
              : (p.type.raw ?? p.type.name),
          required: p.required,
          ...(p.defaultValue ? { default: String(p.defaultValue.value) } : {}),
          ...(p.description ? { description: p.description.replace(/\s+/g, ' ').trim() } : {}),
        };
      })
      .sort((a, b) => Number(b.required) - Number(a.required)),
  });

/* Examples are cut out of the demos, with the sample data that they use. */
const parse = (f: string) =>
  ts.createSourceFile(f, read(f), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const idents = names;
const importsOf = (sf: ts.SourceFile) => {
  const m = new Map<string, { from: string; type: boolean }>();
  for (const s of sf.statements)
    if (ts.isImportDeclaration(s) && s.importClause?.namedBindings && ts.isNamedImports(s.importClause.namedBindings))
      for (const e of s.importClause.namedBindings.elements)
        m.set(e.name.text, {
          from: (s.moduleSpecifier as ts.StringLiteral).text,
          type: s.importClause.isTypeOnly || e.isTypeOnly,
        });
  return m;
};
const data = parse('demos/data.ts'),
  dataImports = importsOf(data),
  consts = new Map<string, { text: string; uses: Set<string> }>();
for (const s of data.statements)
  if (ts.isVariableStatement(s))
    for (const d of s.declarationList.declarations)
      consts.set((d.name as ts.Identifier).text, { text: `const ${d.getText(data)};`, uses: idents(d) });
const on = [...docs].flatMap(([c, d]) => d.props.filter((p) => p.default === 'true').map((p) => `${c}.${p.name}`));
const examples = new Map<string, Example>();
for (const f of readdirSync('demos').filter((x) => /\.tsx$/.test(x) && x !== 'kit.tsx' && !/^(screens|blocks)-/.test(x))) {
  const sf = parse(`demos/${f}`),
    imp = importsOf(sf),
    helpers = new Map<string, ts.FunctionDeclaration>(),
    own = new Map<string, ts.VariableDeclaration>();
  let obj: ts.ObjectLiteralExpression | undefined;
  for (const s of sf.statements) {
    if (ts.isFunctionDeclaration(s) && s.name) helpers.set(s.name.text, s);
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) own.set(d.name.text, d);
    if (ts.isExportAssignment(s) && ts.isObjectLiteralExpression(s.expression)) obj = s.expression;
  }
  for (const p of obj!.properties) {
    if (!ts.isPropertyAssignment(p) || !ts.isCallExpression(p.initializer)) continue;
    const fn = p.initializer.arguments[1] as ts.ArrowFunction,
      used = idents(fn),
      need: Example['data'] = {},
      imports: Example['imports'] = {};
    const pull = (n: string) => {
      const c = consts.get(n);
      if (!c || need[n]) return;
      for (const u of c.uses) {
        if (u !== n) pull(u);
        const t = dataImports.get(u);
        if (t) imports[u] = t;
      }
      need[n] = { text: c.text, uses: [...c.uses] };
    };
    for (const u of used) if (own.has(u)) { const d = own.get(u)!; for (const x of idents(d)) { const i = imp.get(x); if (i?.from === '@/demos/data') pull(x); else if (i && !i.from.startsWith('@/demos/')) imports[x] = i; } need[u] = { text: `const ${d.getText(sf)};`, uses: [...idents(d)].filter((x) => x !== u) }; }
    for (const u of used) {
      const i = imp.get(u);
      if (!i) continue;
      if (i.from === '@/demos/data') pull(u);
      else if (!i.from.startsWith('@/demos/')) imports[u] = i;
    }
    for (const u of used) if (helpers.has(u)) { const h = helpers.get(u)!; need[u] = { text: h.getText(sf), uses: [...idents(h)].filter((x) => x !== u) }; for (const x of idents(h)) { const i = imp.get(x); if (i?.from === '@/demos/data') pull(x); else if (i && !i.from.startsWith('@/demos/')) imports[x] = i; } }
    const block = ts.isBlock(fn.body);
    examples.set((p.name as ts.Identifier | ts.StringLiteral).text, {
      body: block ? (fn.body as ts.Block).statements.map((s) => s.getText(sf)).join('\n') : fn.body.getText(sf),
      block,
      imports,
      data: need,
      on,
    });
  }
}
const list = (
    await Promise.all(
      [...new Set(entries.map((e) => e.module))].map(async (c) =>
        Object.entries((await import(`../demos/${c}.tsx`)).default as Record<string, Demo>),
      ),
    )
  ).flat(),
  demo = new Map(list);

/* Everything has to fit together, or nothing is written. */
const problems: string[] = [],
  ids = new Set<string>();
for (const e of entries) {
  if (ids.has(e.id)) problems.push(`${e.id}: used twice`);
  ids.add(e.id);
  if (!files[`components/gr8r/${e.source}.tsx`]) problems.push(`${e.id}: no file ${e.source}.tsx`);
  if (!NOTES[e.source]) problems.push(`${e.source}: no notes`);
  for (const x of e.exports)
    if (
      !new RegExp(`export (?:const|function|class) ${x}\\b|export \\{[^}]*\\b${x}\\b[^}]*\\}`).test(
        files[`components/gr8r/${e.source}.tsx`] ?? '',
      )
    )
      problems.push(`${e.id}: ${e.source}.tsx does not export ${x}`);
  if (!demo.has(e.id)) problems.push(`${e.id}: no demo`);
  if (!examples.has(e.id)) problems.push(`${e.id}: no example`);
}
for (const d of demo.keys()) if (!ids.has(d)) problems.push(`demo ${d} is not in the catalog`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const alias: Record<string, string> = {
  JsonInputViewer: 'ToolInput',
  JsonOutputViewer: 'ToolOutput',
  SdkExamples: 'CodeTabs',
  CommandPalette: 'CommandMenu',
};
const graph = Object.fromEntries(Object.keys(files).map((f) => [f, deps(f)]));
const items = entries.map((e) => {
  const path = `components/gr8r/${e.source}.tsx`,
    d = graph[path];
  return {
    ...e,
    version: VERSION,
    framework: ['react'],
    responsive: true,
    themes: ['light', 'dark'],
    states: ['Default', ...Object.keys(demo.get(e.id)!.states)],
    stateValues: demo.get(e.id)!.states,
    path,
    dependencies: d.npm,
    uses: d.local.map(unit),
    usedBy: [] as string[],
    notes: NOTES[e.source],
    props: e.exports
      .map((x) => ({ component: x, props: docs.get(x)?.props ?? docs.get(alias[x] ?? '')?.props ?? [] }))
      .filter((x) => x.props.length),
    example: examples.get(e.id)!,
    code: {} as Record<string, string>,
  };
});
await Promise.all(
  items.map(async (i) => {
    const d = demo.get(i.id)!,
      base = defaults(d.controls);
    for (const [k, x] of [['Default', {}] as const, ...Object.entries(d.states)])
      i.code[k] = await exampleCode(i.example, { ...base, ...x });
  }),
);
for (const i of items) for (const k of i.uses) items.filter((x) => x.source === k).forEach((x) => x.usedBy.push(i.id));
const versions = Object.fromEntries(Object.entries(pkg.dependencies).map(([k, v]) => [k, v]));
/* Blocks and screens: their own file, and the components that it uses. */
const made = new Map(entries.flatMap((e) => e.exports.map((x) => [`${e.source}/${x}`, e.id] as const)));
const parts = Object.fromEntries(compositions.map((c) => {
  if (ids.has(c.id)) throw new Error(`${c.id} is a component and a ${c.kind}`);
  const all = read(c.source), sf = parse(c.source), out: string[] = [], seen = new Set<string>(), used = new Set<string>();
  /* Only the parts that this one needs, also out of the shared files. Everything else stays an import. */
  const SHARED: Record<string, string> = { '@/demos/data': 'demos/data.ts', '@/screens/shared': 'screens/shared.tsx' }, books = new Map<string, { all: string; sf: ts.SourceFile; imp: ReturnType<typeof importsOf>; decl: Map<string, ts.Statement | ts.VariableDeclaration> }>();
  const book = (file: string) => { let b = books.get(file); if (b) return b; const sf2 = file === c.source ? sf : parse(file), decl = new Map<string, ts.Statement | ts.VariableDeclaration>(); for (const st of sf2.statements) { if ((ts.isFunctionDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) && st.name) decl.set(st.name.text, st); if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) for (const n of names(d.name)) decl.set(n, d); } b = { all: file === c.source ? all : read(file), sf: sf2, imp: importsOf(sf2), decl }; books.set(file, b); return b; };
  const from = new Map<string, Set<string>>();
  const pull = (n: string, file: string) => { const b = book(file), st = b.decl.get(n); if (!st) { const m = b.imp.get(n); if (!m) return; if (SHARED[m.from]) return pull(n, SHARED[m.from]); used.add(`${m.from}|${n}`); from.set(m.from, (from.get(m.from) ?? new Set()).add(m.type ? `type ${n}` : n)); return; } if (seen.has(`${file}|${n}`)) return; seen.add(`${file}|${n}`); for (const u of names(st)) if (u !== n) pull(u, file); const t = b.all.slice(st.getStart(b.sf), st.end); out.push(ts.isVariableDeclaration(st) ? `const ${t};` : n === c.export ? t : t.replace(/^export (default )?/, '')); };
  if (!book(c.source).decl.has(c.export)) throw new Error(`${c.source} has no ${c.export}`);
  pull(c.export, c.source);
  const head = [...from].sort(([a], [b]) => a.localeCompare(b)).map(([f, l]) => `import { ${[...l].sort().join(', ')} } from '${f}';`).join('\n');
  return [c.id, { source: `'use client';\n${head}\n\n${out.join('\n\n').replaceAll("'/preview/", "'/")}\n`, parts: [...new Set([...used].flatMap((u) => { const [f, n] = u.split('|'); return made.get(`${f.split('/gr8r/')[1]}/${n}`) ?? []; }))] }];
}));
for (const c of Object.values(parts)) c.source = await format(c.source, { parser: 'typescript', singleQuote: true, printWidth: 100 });
const base = {
  version: VERSION,
  hash: '',
  categories: CATEGORIES,
  versions,
  items,
  compositions: parts,
  units: Object.keys(files).map((f) => ({ name: unit(f), path: f, npm: graph[f].npm, uses: graph[f].local.map(unit) })),
  theme: css,
  files,
};
base.hash = createHash('sha256').update(JSON.stringify(base)).digest('hex').slice(0, 16);
export type Registry = typeof base;
const out = JSON.stringify(base),
  file = 'generated/registry.json',
  /* A short list for pages that only count: the whole registry is too large for them. */
  small = JSON.stringify(Object.fromEntries(items.map((i) => [i.id, i.states.length]))),
  smallFile = 'generated/variants.json';
if (process.argv.includes('--check')) {
  if (!existsSync(file) || read(file) !== out || !existsSync(smallFile) || read(smallFile) !== small) {
    console.error(`${file} is out of date. Run npm run registry.`);
    process.exit(1);
  }
  console.log('registry is up to date');
} else {
  mkdirSync('generated', { recursive: true });
  writeFileSync(file, out);
  writeFileSync(smallFile, small);
  console.log(`${items.length} components, ${Object.keys(files).length} files, ${Math.round(out.length / 1024)} KB`);
}
const thin = items.filter((i) => !i.props.length).map((i) => i.id);
if (thin.length) console.warn('no props found:', thin.join(', '));
