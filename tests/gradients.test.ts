import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import test from 'node:test';
import { transformSync } from 'esbuild';
import { findGradients, GRADIENT_MAP, GRADIENTS, LIMITS, packLook, readLook, SETS } from '../lib/gradients';
import { gradientHtml, gradientReact } from '../lib/gradients/code';
import { oklab } from '../lib/gradients/draw';
test('gradients: 102 in 17 collections, each with its own name, colors and still picture', () => {
  assert.equal(GRADIENTS.length, 102); assert.equal(GRADIENT_MAP.size, 102); assert.equal(new Set(GRADIENTS.map((g) => g.look.colors.join())).size, 102); for (const k of Object.keys(SETS)) assert.equal(GRADIENTS.filter((g) => g.set === k).length, 6, k);
  for (const g of GRADIENTS) { assert.match(g.id, /^[a-z0-9-]+$/); assert.equal(g.look.colors.length, 5); assert.ok(g.look.colors.every((c) => /^#[0-9a-f]{6}$/.test(c)), g.id); assert.equal(g.look.v.length, 4); for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) assert.ok(Number.isFinite(g.look[k]) && g.look[k] >= LIMITS[k][0] && g.look[k] <= LIMITS[k][1], `${g.id} ${k}`); const f = new URL(`../public/gradients/${g.id}.webp`, import.meta.url); assert.ok(existsSync(f) && statSync(f).size > 1500, g.id); }
  const [l, a, b] = oklab('#ffffff'); assert.ok(Math.abs(l - 1) < 0.01 && Math.abs(a) < 0.01 && Math.abs(b) < 0.01);
});
test('gradients: a changed look survives the address, and a broken one is ignored', () => {
  const g = GRADIENT_MAP.get('rosewater')!, l = { ...g.look, colors: ['#000000', '#112233', '#445566', '#778899', '#ffffff'], angle: -45, grain: 0.3 }; assert.deepEqual(readLook(packLook(l), g.look), l); for (const s of ['', 'x', '1-2-3_4', `${packLook(l)}_9`, packLook(l).replace('112233', 'zzzzzz')]) assert.equal(readLook(s, g.look), g.look);
  assert.equal(readLook(packLook({ ...l, time: 9999 }), g.look).time, 40);
});
test('gradients: the code files stand on their own', () => {
  for (const g of GRADIENTS) { const r = gradientReact(g), h = gradientHtml(g); transformSync(r, { loader: 'tsx' }); assert.doesNotMatch(r + h, /[«»]|undefined|NaN/); assert.doesNotThrow(() => new Function(h.split('<script>')[1].split('</script>')[0]), g.id); }
});
test('gradients: search reads names, looks and colors', () => { assert.deepEqual(findGradients('eclipse').map((g) => g.id), ['eclipse']); assert.equal(findGradients('smoke').length, 6); assert.ok(findGradients('blue').length > 8); assert.equal(findGradients('zzz').length, 0); });
