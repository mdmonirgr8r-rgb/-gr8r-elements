/**
 * Validates the library in batches of 250 and saves progress after each one, so an interrupted run picks up where it stopped.
 * A batch runs again only when its artwork, motion or sound changed. Run: npm run batches
 */
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { transform } from 'esbuild';
import { ambient, buildLayers, FORMAT_INFO, FORMATS, generate, GLYPHS, motionOf, renderIcon, searchGlyphs, soundOf, STYLES, validateSvg } from '../packages/core/src/index';
import { TOO_CLOSE } from '../packages/core/src/glyphs/clash';
const SIZE = 250, TARGET = 10_000, FILE = 'ICON_BUILD_MANIFEST.json', total = Math.ceil(GLYPHS.length / SIZE);
interface Batch { batch: number; from: string; to: string; icons: number; originals: number; combinations: number; status: number; svg: number; code: number; motion: number; sound: number; search: number; errors: string[]; key: string; art: string[] }
const engine = createHash('sha1').update(['render', 'parts', 'solid', 'raster', 'path', 'signature', 'motion', 'sounds', 'color', 'codegen'].map((f) => readFileSync(`packages/core/src/${f}.ts`, 'utf8')).join('')).digest('hex').slice(0, 12);
const part = (n: number) => GLYPHS.slice(n * SIZE, (n + 1) * SIZE), keyOf = (n: number) => createHash('sha1').update(engine + JSON.stringify(part(n))).digest('hex').slice(0, 16);
async function run(n: number): Promise<Batch> {
  const list = part(n), errors: string[] = [], art: string[] = []; let svg = 0, code = 0, motion = 0, sound = 0, search = 0;
  for (const g of list) {
    for (const style of STYLES) { const s = renderIcon(g, { style, uid: 'u' }), e = validateSvg(s), ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); if (e.length || new Set(ids).size !== ids.length || [...s.matchAll(/url\(#([^)]+)\)/g)].some((m) => !ids.includes(m[1])) || !/viewBox="0 0 24 24"/.test(s) || /<image|NaN/.test(s)) errors.push(`${g.id}/${style}: invalid SVG`); else svg++; if (!buildLayers(g, { style }).layers.every((l) => /^[A-Z][A-Za-z0-9]+(-[A-Z][A-Za-z]+)+$/.test(l.name))) errors.push(`${g.id}/${style}: layer name`); art.push(createHash('sha1').update(s.replace(/ aria-[a-z]+="[^"]*"/g, '')).digest('base64').slice(0, 12)); }
    for (const f of FORMATS) { const o = generate(g, f, { style: 'line', motion: FORMAT_INFO[f].animated ? motionOf(g) : null }); if (o.length < 40 || /NaN|\[object/.test(o)) errors.push(`${g.id}/${f}: broken`); else code++; }
    await transform(generate(g, 'tsx', { style: 'layered' }), { loader: 'tsx' }).catch(() => errors.push(`${g.id}: TSX does not compile`));
    try { const m = motionOf(g); ambient(m); if (!m.tracks.length || m.tracks.some((t) => t.keys[0][0] !== 0 || t.keys.at(-1)![0] !== 1)) throw new Error('no start or end'); for (const style of ['line', 'glass'] as const) { const a = renderIcon(g, { style, uid: 'u', motion: m }); if (validateSvg(a).length || !/@keyframes[\s\S]*prefers-reduced-motion/.test(a)) throw new Error(style); } motion++; } catch (e) { errors.push(`${g.id}: motion, ${(e as Error).message}`); }
    const s = soundOf(g); if ([s.profileId, ...Object.values(s.states ?? {})].every((p) => existsSync(`public/sounds/hover/${p}.ogg`) && existsSync(`public/sounds/hover/${p}.mp3`))) sound++; else errors.push(`${g.id}: sound ${s.profileId} missing`);
    if (g.name && g.tags.length && g.description && g.keywords.length) search++; else errors.push(`${g.id}: metadata`);
  }
  for (const g of list.filter((_, i) => i % 25 === 0)) if (!searchGlyphs(GLYPHS, g.id.replace(/-/g, ' ')).slice(0, 12).some((x) => x.id === g.id)) errors.push(`${g.id}: not found by its own name`);
  return { batch: n + 1, from: list[0].id, to: list.at(-1)!.id, icons: list.length, originals: list.filter((g) => g.kind === 'glyph').length, combinations: list.filter((g) => g.kind === 'pair').length, status: list.filter((g) => g.kind === 'badge').length, svg, code, motion, sound, search, errors, key: keyOf(n), art };
}
if (process.env.WORKER) { process.on('message', async (n: number) => process.send!(await run(n))); process.send!('ready'); }
else {
  const old = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as { batches: Batch[] }).batches : [], cache = 'node_modules/.cache/gr8r', done: Batch[] = []; mkdirSync(cache, { recursive: true });
  const todo: number[] = []; for (let n = 0; n < total; n++) { const b = old.find((x) => x.batch === n + 1), f = `${cache}/art-${n}.json`; if (b && b.key === keyOf(n) && !b.errors.length && existsSync(f)) done.push({ ...b, art: JSON.parse(readFileSync(f, 'utf8')) }); else todo.push(n); }
  const sum = (k: 'icons' | 'svg' | 'code' | 'motion' | 'sound' | 'search' | 'originals' | 'combinations' | 'status') => done.reduce((a, b) => a + b[k], 0);
  const saveAll = () => { done.sort((a, b) => a.batch - b.batch); const seen = new Set<string>(); let twins = 0; for (const b of done) for (const h of b.art) { if (seen.has(h)) twins++; seen.add(h); } const valid = done.reduce((a, b) => a + b.icons - new Set(b.errors.map((e) => e.split(/[/:]/)[0])).size, 0);
    writeFileSync(FILE, JSON.stringify({ target: TARGET, uniqueIcons: { inLibrary: GLYPHS.length, validated: valid, remaining: Math.max(0, TARGET - valid), originalDrawings: sum('originals'), symbolInFrame: sum('combinations'), statusVersions: sum('status') }, styleVariants: STYLES.length, svgAssets: { validated: sum('svg'), identical: twins }, codeExports: sum('code'), motionComplete: sum('motion'), soundComplete: sum('sound'), metadataComplete: sum('search'), rejectedAsTooSimilar: TOO_CLOSE.split(' ').filter(Boolean).length, batchesDone: done.length, batchesTotal: total, errors: done.reduce((a, b) => a + b.errors.length, 0), batches: done.map(({ art: _, ...b }) => b) }, null, 1)); return { valid, twins }; };
  console.log(`${total} batches, ${done.length} already valid, ${todo.length} to run`);
  await Promise.all(Array.from({ length: Math.min(4, todo.length) }, () => new Promise<void>((ok, no) => { const w = fork(new URL(import.meta.url), [], { env: { ...process.env, WORKER: '1' }, execArgv: process.execArgv }), next = () => { const n = todo.shift(); if (n === undefined) { w.kill(); ok(); } else w.send(n); }; w.on('message', (m) => { if (m === 'ready') return next(); const b = m as Batch; writeFileSync(`${cache}/art-${b.batch - 1}.json`, JSON.stringify(b.art)); done.push(b); const { valid } = saveAll(); console.log(`batch ${String(b.batch).padStart(3, '0')}  ${b.icons} icons  ${b.errors.length} errors  ${valid.toLocaleString('en')} valid so far`); next(); }); w.on('exit', (c) => { if (c) no(new Error('A worker stopped. Run again to resume.')); }); })));
  const { valid, twins } = saveAll(), bad = done.flatMap((b) => b.errors); console.log(`${valid.toLocaleString('en')} valid icons, ${sum('svg').toLocaleString('en')} SVG assets, ${twins} identical, ${bad.length} errors`); if (bad.length) console.log(bad.slice(0, 40).join('\n')); process.exit(bad.length || twins ? 1 : 0);
}
