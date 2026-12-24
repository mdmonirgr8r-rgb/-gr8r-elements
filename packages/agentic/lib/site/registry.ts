import data from '@/generated/registry.json';
import type { Category } from '@/catalog';
import type { Note } from '@/catalog/notes';
import type { Example } from '@/lib/site/example';

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
}
export interface Item {
  id: string;
  name: string;
  category: Category;
  source: string;
  exports: string[];
  description: string;
  module: string;
  aliases: string[];
  interaction: 'static' | 'interactive' | 'animated';
  also: Category[];
  since: string;
  version: string;
  framework: string[];
  responsive: boolean;
  themes: string[];
  states: string[];
  path: string;
  dependencies: string[];
  uses: string[];
  usedBy: string[];
  notes: Note;
  props: { component: string; props: Prop[] }[];
  code: Record<string, string>;
  example: Example;
  deprecated?: { since: string; use: string };
}
export interface Unit {
  name: string;
  path: string;
  npm: string[];
  uses: string[];
}
interface Registry {
  version: string;
  hash: string;
  categories: Record<Category, string>;
  versions: Record<string, string>;
  items: Item[];
  units: Unit[];
  compositions: Record<string, { source: string; parts: string[] }>;
  theme: Record<string, unknown>;
  files: Record<string, string>;
}
export const registry = data as unknown as Registry;
export const byId = new Map(registry.items.map((i) => [i.id, i]));
const units = new Map(registry.units.map((u) => [u.name, u]));

/** Every word has to appear. Names count more than descriptions. */
export function search(query: string, category?: string, limit = 200): Item[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return registry.items
    .filter((i) => !category || i.category === category || i.also.includes(category as Category))
    .map((i) => {
      const name = `${i.id} ${i.name} ${i.aliases.join(' ')}`.toLowerCase(),
        all =
          `${name} ${i.description} ${registry.categories[i.category]} ${i.exports.join(' ')} ${i.states.join(' ')}`.toLowerCase();
      return {
        i,
        score: words.every((w) => all.includes(w))
          ? 1 + words.reduce((n, w) => n + (i.id === w ? 20 : i.id.startsWith(w) ? 6 : name.includes(w) ? 4 : 0), 0)
          : 0,
      };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.i);
}
/** All source files that a component needs, itself first. */
export function closure(name: string): Unit[] {
  const out: Unit[] = [],
    go = (n: string) => {
      const u = units.get(n);
      if (!u || out.includes(u)) return;
      out.push(u);
      u.uses.forEach(go);
    };
  go(name);
  return out;
}
export const npmDependencies = (source: string) => [...new Set(closure(source).flatMap((u) => u.npm))].sort();
const pinned = (names: string[]) => names.map((n) => `${n}@${registry.versions[n]}`);
const file = (u: Unit) => ({
  path: u.path,
  content: registry.files[u.path],
  type: u.path.startsWith('lib/') ? 'registry:lib' : 'registry:ui',
  target: u.path,
});
/** Sample pictures live on this site. Copied code names them in full, so they also show in another project. */
export const withPictures = (code: string, base: string) => code.replace(/(['"])\/library\//g, `$1${base}/library/`);
export const installCommand = (id: string, base: string) => `npx shadcn@latest add ${base}/r/${id}.json`;

/** The theme in the shape of a registry item: variables have their own field, only the rest is CSS. */
function themeParts() {
  const css = registry.theme as Record<string, Record<string, string>>;
  const color = (v: string) => /^(#|rgb|hsl|oklch)/.test(v);
  const pick = (key: string, want: boolean) => Object.fromEntries(Object.entries(css[key]).filter(([k, v]) => k.startsWith('--') && color(v) === want));
  const bare = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.slice(2), v]));
  const rest = Object.fromEntries(Object.entries(css).filter(([k]) => ![':root', '.dark', '@theme inline'].includes(k) && !k.startsWith('@custom-variant')));
  /* shadcn makes a Tailwind color from everything in light and dark, so sizes and times stand apart. */
  return {
    cssVars: { theme: bare(css['@theme inline']), light: bare(pick(':root', true)), dark: bare(pick('.dark', true)) },
    css: { ':root': pick(':root', false), '.dark': { 'color-scheme': 'dark', ...pick('.dark', false) }, ...rest },
  };
}

/** One item in the format of shadcn registries. Other items are named by full address, so no setup is needed. */
export function registryItem(name: string, base: string) {
  const head = { $schema: 'https://ui.shadcn.com/schema/registry-item.json', author: 'Gr8r Studio' },
    url = (n: string) => `${base}/r/${n}.json`;
  if (name === 'theme')
    return {
      ...head,
      name: 'theme',
      type: 'registry:style',
      extends: 'none',
      title: 'Gr8r theme',
      description: 'Colors, type, radii, shadows and motion for light and dark.',
      ...themeParts(),
      meta: { version: registry.version },
    };
  const item = byId.get(name),
    u = units.get(item ? item.source : name);
  if (!u) return null;
  return {
    ...head,
    name,
    type: u.path.startsWith('lib/') ? 'registry:lib' : 'registry:ui',
    title: item?.name ?? u.name,
    description: item?.description ?? `Part of the Gr8r library, used by other components.`,
    dependencies: pinned(u.npm),
    registryDependencies: [url('theme'), ...u.uses.map(url)],
    files: [file(u)],
    ...(item
      ? {
          categories: [item.category],
          docs: `Import: import { ${item.exports.join(', ')} } from '@/components/gr8r/${item.source}'`,
        }
      : {}),
    meta: {
      version: registry.version,
      ...(item ? { since: item.since, states: item.states, themes: item.themes, responsive: item.responsive } : {}),
    },
  };
}
export const registryIndex = (base: string) => ({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'gr8r',
  homepage: `${base}/components`,
  items: [
    'theme',
    ...registry.units.filter((u) => !byId.has(u.name)).map((u) => u.name),
    ...registry.items.map((i) => i.id),
  ].map((n) => {
    const { $schema: _s, css: _c, cssVars: _v, ...x } = registryItem(n, base)! as Record<string, unknown> & { files?: object[] };
    return { ...x, ...(x.files ? { files: x.files.map((f) => ({ ...f, content: undefined })) } : {}) };
  }),
});
/** Small and complete enough for a search field or an assistant. */
export const summary = (i: Item) => ({
  name: i.name,
  id: i.id,
  category: i.category,
  version: i.version,
  description: i.description,
  framework: i.framework,
  responsive: i.responsive,
  themes: i.themes,
  states: i.states,
  exports: i.exports,
  import: `@/components/gr8r/${i.source}`,
});

/** The documentation of one component as Markdown, for people and for assistants. */
export function markdown(i: Item, base: string) {
  const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' '),
    code = (c: string, l = 'tsx') => `\`\`\`${l}\n${c.trim()}\n\`\`\``;
  return [
    `# ${i.name}`,
    i.description,
    `Category: ${registry.categories[i.category]}. Version ${i.version}, since ${i.since}. Works in light and dark.${i.deprecated ? ` Deprecated since ${i.deprecated.since}, use ${i.deprecated.use}.` : ''}`,
    '## Installation',
    code(installCommand(i.id, base), 'bash'),
    '## Import',
    code(`import { ${i.exports.join(', ')} } from '@/components/gr8r/${i.source}';`),
    '## Example',
    code(withPictures(i.code.Default, base)),
    ...(i.props.length
      ? [
          '## Props',
          ...i.props.flatMap((p) => [
            `### ${p.component}`,
            [
              '| Prop | Type | Default | Description |',
              '| --- | --- | --- | --- |',
              ...p.props.map(
                (x) =>
                  `| \`${x.name}\`${x.required ? ' (required)' : ''} | \`${cell(x.type)}\` | ${x.default ? `\`${cell(x.default)}\`` : ''} | ${cell(x.description ?? '')} |`,
              ),
            ].join('\n'),
          ]),
        ]
      : []),
    '## States',
    i.states.map((s) => `- ${s}`).join('\n'),
    '## Responsive behavior',
    i.notes.responsive,
    '## Accessibility',
    i.notes.a11y,
    ...(i.notes.keys
      ? [
          [
            '| Key | What it does |',
            '| --- | --- |',
            ...Object.entries(i.notes.keys).map(([k, v]) => `| ${k} | ${v} |`),
          ].join('\n'),
        ]
      : []),
    '## Dependencies',
    `Packages: ${npmDependencies(i.source).join(', ') || 'none'}. Files: ${closure(i.source)
      .map((u) => u.path)
      .join(', ')}.`,
  ].join('\n\n');
}

/** What people look at next: the same file first, then the same category with words in common. */
export function related(i: Item, count = 8): Item[] {
  const words = new Set(`${i.name} ${i.description}`.toLowerCase().split(/\W+/).filter((w) => w.length > 4));
  const score = (x: Item) => (x.source === i.source ? 6 : 0) + (x.category === i.category ? 3 : 0) + (i.uses.includes(x.source) ? 2 : 0) + `${x.name} ${x.description}`.toLowerCase().split(/\W+/).filter((w) => words.has(w)).length;
  return registry.items.filter((x) => x !== i).map((x) => ({ x, n: score(x) })).sort((a, b) => b.n - a.n).slice(0, count).map(({ x }) => x);
}
