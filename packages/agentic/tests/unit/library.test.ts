import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entries } from '@/catalog';
import { examples } from '@/examples/list';
import { bounds, closesLoop, layered, radial } from '@/lib/gr8r/graph';
import { lines, tokenize } from '@/lib/gr8r/highlight';
import { colors } from '@/lib/gr8r/tokens';
import { cn, formatDuration, formatNumber, stringify } from '@/lib/gr8r/utils';
import { markdown, registry, registryIndex, registryItem, search } from '@/lib/site/registry';

describe('helpers', () => {
  it('keeps a text size beside a text color', () => { expect(cn('text-g-body text-g-ink', 'text-g-h3')).toBe('text-g-ink text-g-h3'); expect(cn('rounded-g-md', 'rounded-g-lg')).toBe('rounded-g-lg'); });
  it('writes times and numbers', () => { expect([formatDuration(420), formatDuration(4200), formatDuration(185_000), formatDuration(NaN)]).toEqual(['420 ms', '4.2 s', '3 m 05 s', '']); expect([formatNumber(9120), formatNumber(12_400)]).toEqual(['9,120', '12.4K']); });
  it('never throws on strange data', () => { const a: Record<string, unknown> = { n: 10n }; a.a = a; expect(stringify(a)).toContain('[Circular]'); expect(stringify(undefined)).toBe('undefined'); });
  it('keeps every character when it colors code', () => { const src = registry.files['components/gr8r/chart.tsx']; for (const l of ['ts', 'json', 'bash', 'python', 'text'] as const) expect(tokenize(src, l).map((t) => t.text).join('')).toBe(src); expect(lines('a\n\nb', 'ts')).toHaveLength(3); });
});
describe('layout', () => {
  const n = (l: string) => [...l].map((id) => ({ id }));
  it('puts steps after what they need and survives loops', () => { const p = layered(n('abcd'), [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }, { from: 'x', to: 'd' }]); expect(p.get('a')!.x).toBeLessThan(p.get('b')!.x); expect(p.get('b')!.x).toBeLessThan(p.get('c')!.x); expect(p.size).toBe(4); });
  it('never lays boxes on each other', () => { for (const make of [layered, radial]) for (const k of [3, 9, 24]) { const ns = Array.from({ length: k }, (_, i) => ({ id: `n${i}` })), p = [...make(ns, ns.slice(1).map((x, i) => ({ from: `n${Math.floor(i / 3)}`, to: x.id }))).values()]; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) expect(Math.abs(p[i].x - p[j].x) >= 208 || Math.abs(p[i].y - p[j].y) >= 64, `${make.name} ${k}: ${i} on ${j}`).toBe(true); } });
  it('finds loops', () => { const e = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }]; expect(closesLoop(e, 'c', 'a')).toBe(true); expect(closesLoop(e, 'a', 'c')).toBe(false); expect(bounds(new Map()).width).toBeGreaterThan(0); });
  it('is quick for 500 steps', () => { const ns = Array.from({ length: 500 }, (_, i) => ({ id: `${i}` })), t = performance.now(); layered(ns, ns.slice(1).map((x, i) => ({ from: `${Math.floor(i / 2)}`, to: x.id }))); expect(performance.now() - t).toBeLessThan(500); });
});
describe('tokens', () => {
  const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }, ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  it('has enough contrast in both themes', () => { const c = colors as unknown as Record<string, { light: string; dark: string }>, bad: string[] = []; for (const m of ['light', 'dark'] as const) { for (const t of ['ink', 'muted', 'faint']) for (const b of ['bg', 'surface', 'raised', 'sunken']) if (ratio(c[t][m], c[b][m]) < 4.5) bad.push(`${t} on ${b} ${m}`); for (const s of ['idle', 'thinking', 'running', 'waiting', 'success', 'error']) if (ratio(c[s][m], c[`${s}-soft`][m]) < 4.5) bad.push(`${s} ${m}`); if (ratio(c['on-accent'][m], c.accent[m]) < 4.5) bad.push(`accent ${m}`); } expect(bad).toEqual([]); });
  it('is the only source of color in the components', () => { const raw = Object.entries(registry.files).filter(([f]) => f.endsWith('.tsx')).flatMap(([f, s]) => (s.match(/#[0-9a-f]{6}\b|\b(?:bg|text|border)-(?:gray|slate|zinc|neutral|red|blue|green|amber)-\d+/gi) ?? []).map((x) => `${f} ${x}`)); expect(raw).toEqual([]); });
});
describe('registry', () => {
  it('names every dependency by an address that exists', () => { for (const x of [...registry.units.map((u) => u.name), ...entries.map((e) => e.id)]) { const i = registryItem(x, 'https://x.y') as unknown as { registryDependencies: string[]; files: { content: string; target: string }[]; dependencies: string[] }; expect(i.files[0].content.length).toBeGreaterThan(50); for (const d of i.registryDependencies) expect(registryItem(/\/r\/([a-z0-9-]+)\.json$/.exec(d)![1], 'https://x.y'), `${x} needs ${d}`).toBeTruthy(); for (const d of i.dependencies) expect(d).toMatch(/^(@[^/]+\/)?[^@]+@\^?\d/); } });
  it('lists everything and knows nothing else', () => { const l = registryIndex('https://x.y').items as unknown as { name: string }[]; expect(new Set(l.map((x) => x.name)).size).toBe(l.length); expect(l.length).toBeGreaterThan(entries.length); expect(registryItem('no-such-thing', 'https://x.y')).toBeNull(); });
  it('finds components by words', () => { expect(search('approval')[0].id).toBe('approval-card'); expect(search('timeline agent').map((i) => i.id)).toContain('agent-timeline'); expect(search('zzzz')).toEqual([]); });
  it('has the thirteen parts of the documentation in its data', () => { for (const i of registry.items) { const m = markdown(i, 'https://x.y'); for (const h of ['Installation', 'Import', 'Example', 'States', 'Responsive behavior', 'Accessibility', 'Dependencies']) expect(m, i.id).toContain(`## ${h}`); expect(i.props.length, i.id).toBeGreaterThan(0); } });
  it('keeps the product free of the site', () => { for (const [f, s] of Object.entries(registry.files)) expect(s, f).not.toMatch(/from '@\/(site|demos|app|catalog|examples|lib\/site)/); });
  it('says truly what the example screens are made of', () => { const by = new Map(entries.flatMap((e) => e.exports.map((x) => [`${e.source}/${x}`, e.id] as const))); for (const e of examples) { const s = readFileSync(`examples/${e.id}.tsx`, 'utf8'), used = new Set([...s.matchAll(/import \{([^}]+)\} from '@\/components\/gr8r\/([^']+)'/g)].flatMap((m) => m[1].split(',').map((x) => by.get(`${m[2]}/${x.trim()}`)).filter(Boolean))); for (const c of e.components) expect(used, `${e.id}: ${c}`).toContain(c); } expect(readdirSync('examples').length).toBeGreaterThan(6); });
});
