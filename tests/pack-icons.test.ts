import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Box3, type Material, type Mesh, type MeshPhysicalMaterial } from 'three';
import { GLASS_MAP } from '../lib/content/glass-icons';
import { MODEL_MAP } from '../lib/content/models';
import { PACK, PACK_GROUPS } from '../lib/content/pack-icons';
import { item } from '../lib/server/items';
import { build, PALETTE } from '../lib/three/pack-core';
import { MODELS } from '../lib/three/pack-icons';

// The brief itself names more than four colors for these objects.
const MORE: Record<string, number> = { wallet: 5, 'growth-chart': 5, 'game-controller': 6, 'color-swatches': 8, burger: 6, 'ramen-bowl': 7, pancakes: 5, 'ice-cream': 5, rickshaw: 7 };
const FINISH: Record<string, Partial<MeshPhysicalMaterial>> = { satin: { roughness: .38, metalness: 0, clearcoat: .35, clearcoatRoughness: .3 }, clay: { roughness: .65, metalness: 0 }, rubber: { roughness: .8, metalness: 0 }, metal: { roughness: .25, metalness: 1 }, glass: { transmission: 1, roughness: .05, ior: 1.45, thickness: .3 } };
test('icon pack: fifty names, fifty models, one still each, saved like any other item', () => {
  assert.equal(PACK.length, 50); assert.deepEqual(PACK.map((p) => p.key).sort(), Object.keys(MODELS).sort()); assert.equal(new Set(PACK.map((p) => p.name)).size, 50); assert.ok(PACK.every((p) => PACK_GROUPS.includes(p.group)));
  for (const { id } of PACK) { assert.ok(!MODEL_MAP.has(id) && !GLASS_MAP.has(id), id); assert.ok(item.safeParse({ kind: '3d', id }).success, id); const f = `public/3d/${id}.webp`; assert.ok(existsSync(f), id); assert.equal(readFileSync(f).toString('latin1', 8, 12), 'WEBP', id); }
});
test('icon pack: every object keeps to the palette, the five materials and named parts', () => {
  for (const { key, name } of PACK) {
    const g = build(MODELS[key], name), colors = g.userData.colors as string[], names = new Set<string>(); assert.ok(colors.every((c) => PALETTE[c]), `${key}: ${colors}`); assert.ok(colors.length <= (MORE[key] ?? 4), `${key} uses ${colors.length} colors`);
    g.traverse((o) => {
      assert.ok(o.name, `${key} has a part without a name`); if (o === g) return; assert.ok(!names.has(o.name), `${key}: two parts are called ${o.name}`); names.add(o.name); if (!(o as Mesh).isMesh) return;
      const { geometry, material } = o as Mesh, m = material as MeshPhysicalMaterial; assert.equal((material as Material).type, 'MeshPhysicalMaterial', key); const f = FINISH[m.name.split(' ')[0] === 'glow' ? 'satin' : m.name.split(' ')[0]]; assert.ok(f, `${key}: ${m.name}`); for (const [k, v] of Object.entries(f)) assert.equal(m[k as 'roughness'], v, `${key}: ${m.name} ${k}`);
      const P = geometry.attributes.position.array; for (let i = 0; i < P.length; i++) if (!Number.isFinite(P[i])) assert.fail(`${key}: ${o.name} has a broken point`);
    });
    const b = new Box3().setFromObject(g); assert.ok(!b.isEmpty() && names.size > 3, key);
  }
});
test('icon pack: the single HTML file stands alone and is up to date', () => {
  const h = readFileSync('docs/studio-icon-pack.html', 'utf8'), body = (f: string) => readFileSync(`lib/three/pack-${f}.js`, 'utf8').replace(/^import .*;\n/gm, '').replace(/^export (const|function)/gm, '$1').replace(/^export \{[^}]*\};$/m, '').trim();
  assert.ok(!/<(script|link|img)[^>]+(src|href)=/.test(h)); assert.ok(!/\/\*(THREE|CORE|ICONS|LIST|GROUPS)\*\//.test(h)); for (const f of ['a', 'b', 'c', 'd', 'e']) assert.ok(h.includes(body(f)), `pack-${f}: run npm run build:pack`); assert.ok(h.includes(body('core').slice(body('core').indexOf('/* ---------- geometry'))), 'pack-core: run npm run build:pack');
});
