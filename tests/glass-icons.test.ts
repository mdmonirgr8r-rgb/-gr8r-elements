import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GLASS, GLASS_GROUPS } from '../lib/content/glass-icons';
import { MODEL_MAP } from '../lib/content/models';
import { item } from '../lib/server/items';
import { BUILD } from '../lib/three/glass-icons';
import type { Part } from '../lib/three/glass-core';

test('glass icons: fifty names, fifty forms, ten in each group, one still each', () => {
  assert.equal(GLASS.length, 50); assert.deepEqual(GLASS.map((g) => g.key).sort(), Object.keys(BUILD).sort()); assert.equal(new Set(GLASS.map((g) => g.name)).size, 50);
  for (const g of GLASS_GROUPS) assert.equal(GLASS.filter((x) => x.group === g).length, 10, g);
  for (const g of GLASS) { assert.ok(!MODEL_MAP.has(g.id), g.id); assert.ok(item.safeParse({ kind: '3d', id: g.id }).success, g.id); assert.ok(existsSync(`public/3d/${g.id}.webp`), g.id); }
});
test('glass icons: every icon has its own forms, with a body, sound boxes and an emblem', () => {
  const seen = new Map<string, string>();
  for (const { key } of GLASS) {
    // The recipes call the kit, so a small stand-in records what they add.
    const parts: Part[] = [], add = (kind: Part['kind']) => (f: Part['f']) => { parts.push({ kind, f }); return f; }; let marks = 0;
    BUILD[key]({ parts, body: add('body'), clear: add('clear'), trim: add('trim'), white: add('emblem'), mark: (f2: { b: number[]; d(x: number, y: number): number }) => { marks++; assert.ok(f2.b.every(Number.isFinite) && Number.isFinite(f2.d(.1, .1)), key); } } as never);
    assert.ok(parts.some((p) => p.kind === 'body'), key); assert.ok(marks + parts.filter((p) => p.kind === 'emblem').length > 0, `${key} has no emblem`);
    for (const { f } of parts) { const [a, b, c, d, e, g] = f.b; assert.ok(f.b.every(Number.isFinite) && a < d && b < e && c < g, key); assert.ok(f.d(d + 1, e + 1, g + 1) > 0, `${key}: a form is open at its box`); }
    const sign = parts.map((p) => p.f.b.map((v) => v.toFixed(2)).join()).sort().join('|'); assert.ok(!seen.has(sign), `${key} is the same as ${seen.get(sign)}`); seen.set(sign, key);
  }
});
test('glass icons: the single HTML file stands alone and is up to date', () => {
  const h = readFileSync('docs/soft-glass-icons.html', 'utf8'), core = readFileSync('lib/three/glass-core.js', 'utf8'), icons = readFileSync('lib/three/glass-icons.js', 'utf8');
  assert.ok(!/<(script|link|img)[^>]+(src|href)=/.test(h)); assert.ok(!/\/\*(THREE|CORE|ICONS|LIST)\*\//.test(h));
  for (const s of [core.slice(core.indexOf('function studioLight'), core.indexOf('class Kit')), icons.slice(icons.indexOf("'money-bag': (k)"), icons.indexOf('/** The trim that runs'))]) assert.ok(h.includes(s.trim()), 'run npm run build:glass');
});
