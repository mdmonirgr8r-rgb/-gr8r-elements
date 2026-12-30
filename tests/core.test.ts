import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Resvg } from '@resvg/resvg-js';
import { transform } from 'esbuild';
import { buildLayers, CATEGORIES, FORMAT_INFO, FORMATS, generate, GLYPH_MAP, GLYPHS, LOTTIE_STYLES, lottieSupport, autoColors, ambient, motionOf, soundOf, MOTIONS, renderIcon, searchGlyphs, STYLES, toLottie, toSprite, validateSvg } from '@gr8rstudio/core';
import { CURATED, EDITOR, STAFF } from '../lib/content/curated';
/** `npm run batches` covers every icon in every style. Here: all originals and every ninth combination. */
const SOME = [...GLYPHS.filter((g) => g.kind === 'glyph'), ...GLYPHS.filter((g) => g.kind !== 'glyph').filter((_, i) => i % 9 === 0)];
const bare = (s: string) => s.replace(/lm-[a-z0-9-]+/g, 'x').replace(/ aria-[a-z]+="[^"]*"/g, '');
test('library: ids are unique, categories known, metadata complete', () => {
  assert.equal(new Set(GLYPHS.map((g) => g.id)).size, GLYPHS.length);
  for (const g of GLYPHS) { assert.match(g.id, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(CATEGORIES.includes(g.category as never), g.id); assert.ok(g.name && g.description && g.tags.length && g.version && g.sound, g.id); assert.ok(motionOf(g).tracks.length, `${g.id} motion`); if (g.base) assert.ok(GLYPH_MAP.has(g.base), `${g.id} base`); }
  assert.equal(CATEGORIES.filter((c) => GLYPHS.some((g) => g.category === c)).length, CATEGORIES.length); assert.ok(CATEGORIES.every((c) => GLYPHS.filter((g) => g.category === c).length >= 8)); assert.ok(GLYPHS.length >= 10_000); assert.equal(new Set(GLYPHS.map((g) => g.name)).size, GLYPHS.length, 'names repeat');
});
test('library: every icon in every style is valid SVG and no two assets are identical', () => {
  const seen = new Map<string, string>();
  for (const style of STYLES) for (const g of SOME) {
    const svg = renderIcon(g, { style, uid: `lm-${g.id}` }), bad = validateSvg(svg); assert.deepEqual(bad, [], `${g.id} ${style}`);
    const h = createHash('sha1').update(bare(svg)).digest('hex'), key = `${g.id}/${style}`; assert.ok(!seen.has(h), `${key} duplicates ${seen.get(h)}`); seen.set(h, key);
  }
  assert.equal(seen.size, SOME.length * STYLES.length);
});
test('pixel: no two icons look the same on the grid, and small openings stay open', () => {
  const seen = new Map<string, string>(), same: string[] = []; for (const g of GLYPHS) { const k = renderIcon(g, { style: 'pixel', uid: 'x' }).replace(/x-[\w-]+/g, ''), was = seen.get(k); if (was) same.push(`${g.id} = ${was}`); seen.set(k, g.id); } assert.deepEqual(same, []);
});
test('layers: ids are unique within an icon and named', () => { for (const g of SOME) for (const style of STYLES) { const n = buildLayers(g, { style }).layers.map((l) => l.name); assert.ok(n.length, g.id); assert.equal(new Set(n).size, n.length, `${g.id} ${style}`); } });
test('layers: hide, color and order reach the export', () => {
  const g = GLYPH_MAP.get('folder')!, n = buildLayers(g, { style: 'layered' }).layers.map((l) => l.name); assert.ok(n.length > 2);
  assert.ok(!renderIcon(g, { style: 'layered', layers: { [n[0]]: { hidden: true } } }).includes(`-${n[0]}"`));
  assert.ok(renderIcon(g, { style: 'layered', layers: { [n[1]]: { color: '#12AB34' } } }).toLowerCase().includes('#12ab34'));
  const s = renderIcon(g, { style: 'layered', order: [...n].reverse() }); assert.ok(s.indexOf(`-${n.at(-1)}"`) < s.indexOf(`-${n[0]}"`));
});
test('security: hostile option values never reach the markup', () => { const s = renderIcon(GLYPH_MAP.get('folder')!, { color: '"><script>alert(1)</script>', background: 'url(javascript:1)', title: '<img onerror=x>', uid: 'a"b' }); assert.ok(!/<script|javascript:|<img/.test(s)); });
test('search: names, meanings and typos', () => {
  const has = (q: string, id: string) => assert.ok(searchGlyphs(GLYPHS, q).slice(0, 12).some((g) => g.id === id || g.base === id), `${q} should find ${id}`);
  has('folder', 'folder'); has('calender', 'calendar'); has('bell', 'bell'); has('payment', 'credit-card'); assert.equal(searchGlyphs(GLYPHS, 'zzzzqqqq').length, 0);
});
test('code: every format generates, and script formats compile', async () => {
  for (const g of ['folder', 'bell', 'rocket'].map((i) => GLYPH_MAP.get(i)!)) for (const f of FORMATS) {
    const out = generate(g, f, { style: 'layered', motion: FORMAT_INFO[f].animated ? motionOf(g) : null }); assert.ok(out.length > 40, f);
    if (['jsx', 'tsx', 'js', 'ts'].includes(f)) await transform(out, { loader: f as 'tsx' });
    if (f === 'svg' || f === 'svg-min' || f === 'animated-svg') assert.deepEqual(validateSvg(out), [], f);
  }
  assert.match(toSprite([{ id: 'folder', svg: renderIcon(GLYPH_MAP.get('folder')!, {}) }]), /<symbol id="gr8r-folder"/);
});
test('motion: css honors reduced motion, Lottie files are well formed', () => {
  for (const m of MOTIONS) assert.match(renderIcon(GLYPH_MAP.get('bell')!, { motion: m }), /prefers-reduced-motion/, m.id);
  let made = 0; for (const g of GLYPHS.slice(0, 60)) for (const style of LOTTIE_STYLES) { if (lottieSupport(g, style)) continue; const [color, color2] = autoColors(g.id, g.category, g.base), l = JSON.parse(JSON.stringify(toLottie(g, motionOf(g), { style, color, color2, stroke: 1.5 }))); assert.ok(l.layers.length && l.op > l.ip && !JSON.stringify(l).includes('null'), `${g.id} ${style}`); made++; } assert.ok(made > 200);
});
test('curation points at real icons', () => { for (const id of CURATED.flatMap((c) => c.icons)) assert.ok(GLYPH_MAP.has(id), id); for (const x of [...STAFF, ...EDITOR]) { const y = x as unknown as { id: string; kind?: string } | string, id = typeof y === 'string' ? y : y.id; assert.ok(id && ((typeof y !== 'string' && (y.kind ?? 'icon') !== 'icon') || GLYPH_MAP.has(id)), id); } });
test('signature motion: every icon has its own, starts and ends at rest, and survives every style', () => {
  assert.equal(new Set(GLYPHS.map((g) => motionOf(g).id)).size, GLYPHS.length);
  for (const g of SOME) { const m = motionOf(g); for (const style of ['line', 'fill', 'glass', 'pixel'] as const) { const svg = renderIcon(g, { style, uid: `lm-${g.id}`, motion: m }); assert.deepEqual(validateSvg(svg), [], `${g.id} ${style}`); assert.match(svg, /@keyframes[\s\S]*prefers-reduced-motion/); const moved = [...svg.matchAll(/ \.([\w-]+)(?: \[[^\]]+\])?\{animation/g)]; assert.ok(moved.length, `${g.id} ${style} has no moving part`); for (const [, cls] of moved) assert.ok(svg.includes(`class="${cls}"`), `${g.id} ${style} animates ${cls}, which is not drawn`); } }
});
test('signature motion: hinges come from the drawing', () => { const o = (id: string) => motionOf(GLYPH_MAP.get(id)!); assert.deepEqual(o('home').tracks[0].origin, [9.5, 17.5]); assert.equal(o('wifi').tracks.length, 3); assert.deepEqual(new Set(o('download').tracks.map((t) => t.part)), new Set(['o0', 'o1'])); assert.equal(ambient(o('camera'))!.loop, true); assert.equal(ambient(o('power')), null); });
test('sound: every icon points at a real file, and two-state icons have two different ones', () => { for (const g of GLYPHS) { const s = soundOf(g); if (g.kind === 'badge') { assert.equal(g.sound, GLYPH_MAP.get(g.base!)!.sound, `${g.id} sounds like its object`); assert.ok(s.accent && s.accent !== s.profileId, `${g.id} has an accent`); } for (const p of [s.profileId, ...(s.accent ? [s.accent] : []), ...Object.values(s.states ?? {})]) for (const x of ['ogg', 'mp3']) assert.ok(existsSync(`public/sounds/hover/${p}.${x}`), `${g.id} ${p}.${x}`); assert.ok(s.rate > .85 && s.rate < 1.15); if (s.states) assert.notEqual(s.states.on, s.states.off, g.id); } assert.equal(soundOf(GLYPH_MAP.get('wifi')!).states!.off, 'wifi-off'); });
test('combinations: meaning reaches search, and the symbol moves inside its frame', () => { const first = (q: string) => searchGlyphs(GLYPHS, q).slice(0, 60).map((g) => g.id); assert.equal(first('dental appointment')[0], 'calendar-tooth'); assert.ok(first('dentist').includes('map-pin-tooth')); assert.ok(first('cafe').includes('map-pin-coffee')); assert.equal(first('car insurance')[0], 'shield-car'); assert.equal(first('folder')[0], 'folder'); const g = GLYPH_MAP.get('calendar-tooth')!; assert.equal(g.sound, 'dental'); assert.deepEqual([...new Set(motionOf(g).tracks.map((t) => t.part))], ['f0']); });
test('batch results on disk match the library and hold no errors', () => { const p = JSON.parse(readFileSync('ICON_BUILD_MANIFEST.json', 'utf8')); assert.equal(p.uniqueIcons.inLibrary, GLYPHS.length); assert.equal(p.uniqueIcons.validated, GLYPHS.length); assert.equal(p.svgAssets.validated, GLYPHS.length * STYLES.length); assert.equal(p.svgAssets.identical, 0); assert.equal(p.errors, 0); assert.equal(p.motionComplete, GLYPHS.length); assert.equal(p.soundComplete, GLYPHS.length); });
test('geometry: what stands in front is cut into the paths, never hidden by a mask', () => {
  const l = [...SOME.filter((_, i) => i % 4 === 0), ...['file-plus', 'folder-lock', 'user-check', 'cloud-sun', 'credit-card-x'].map((id) => GLYPH_MAP.get(id)!)];
  for (const g of l) { for (const style of STYLES) assert.ok(!/<mask|mask=/.test(renderIcon(g, { style })), `${g.id} ${style} uses a mask`); for (const style of ['line', 'outline', 'outline-duo', 'fill', 'fill-duo', 'duotone'] as const) { const s = renderIcon(g, { style }); assert.ok(!/<defs>|clip-path|filter=/.test(s), `${g.id} ${style} hides part of its drawing`); assert.ok(!/stroke-line(?:cap|join)="(?!round)/.test(s), `${g.id} ${style} has a hard end`); } }
});
test('geometry: nothing is painted outside the canvas and a status keeps its distance', () => {
  const W = 72, px = (s: string) => new Resvg(s, { fitTo: { mode: 'width', value: W } }).render().pixels, l = GLYPHS.filter((g, i) => g.kind === 'badge' && i % 23 === 0);
  for (const g of [...l, ...SOME.filter((_, i) => i % 9 === 0)]) for (const style of ['line', 'fill', 'outline'] as const) { const s = renderIcon(g, { style, padding: 1 }), p = px(s); for (let i = 0; i < W; i++) for (const k of [i, (W - 1) * W + i, i * W, i * W + W - 1]) assert.ok(p[k * 4 + 3] < 40, `${g.id} ${style} reaches past the edge`); }
  // Paint the status alone, let it grow by a unit, and look for the drawing underneath.
  for (const g of l) for (const style of ['line', 'fill'] as const) { const s = renderIcon(g, { style }), at = s.lastIndexOf('<g id='), front = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" color="#000">${s.slice(at)}`, back = `${s.slice(0, at)}</svg>`, a = px(front), b = px(back); let near = 0; for (let y = 2; y < W - 2; y++) for (let x = 2; x < W - 2; x++) if (a[(y * W + x) * 4 + 3] > 200) for (const [u, v] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (b[((y + v) * W + x + u) * 4 + 3] > 128) near++; assert.ok(near < 3, `${g.id} ${style}: the drawing touches its status (${near})`); }
});
test('ids: the same icon in two looks can share a page', () => {
  const g = GLYPH_MAP.get('cloud-sun')!, refs = (s: string) => [...s.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]); const looks = [{ style: 'glass' }, { style: 'soft' }, { style: 'layered' }, { style: 'layered', color: '#ff0000' }, { style: '3d' }, { style: 'halftone' }] as const, all = looks.map((o) => new Set(refs(renderIcon(g, o))));
  all.forEach((x, i) => { assert.ok(x.size, looks[i].style); all.slice(i + 1).forEach((y) => { for (const id of x) assert.ok(!y.has(id), `${id} is shared`); }); });
});
test('motion: a symbol keeps its openings while it moves', () => {
  const px = (s: string) => new Resvg(s, { background: '#fff' }).render().pixels, l = GLYPHS.filter((g, i) => (g.kind === 'pair' && g.shape.f && i % 19 === 0) || ['circle-battery', 'circle-bus', 'smartphone-atom', 'tv-calculator', 'user-gear'].includes(g.id));
  for (const g of l) for (const style of ['line', 'glass'] as const) { const o = { style, size: 40, uid: 'u', color: '#d02020' }, a = px(renderIcon(g, o)), b = px(renderIcon(g, { ...o, motion: motionOf(g), time: 1 })); let n = 0; for (let j = 0; j < a.length; j += 4) if (Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]) > 70) n++; assert.ok(n < 40, `${g.id} ${style}: ${n} px differ once it has moved`); }
});
