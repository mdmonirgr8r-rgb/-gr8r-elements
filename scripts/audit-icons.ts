/** Counts and validates the whole library, then writes docs/icon-audit.md. Run: npm run audit */
import { createHash } from 'node:crypto';
import { transform } from 'esbuild';
import { existsSync, writeFileSync } from 'node:fs';
import { ambient, buildLayers, CATEGORIES, GLYPHS, motionOf, FORMAT_INFO, FORMATS, generate, renderIcon, SOUND_STATES, soundOf, STYLES, validateSvg } from '../packages/core/src/index';
import { D } from '../packages/core/src/glyphs/d';
import { E } from '../packages/core/src/glyphs/e';
const originals = GLYPHS.filter((g) => !g.base), added = new Set([...Object.values(D), ...Object.values(E)].flat().map((a) => a[0])), bad: string[] = [], art = new Map<string, string>();
let svgs = 0; const bare = (s: string) => s.replace(/x-uid/g, '').replace(/ aria-[a-z]+="[^"]*"/g, '');
for (const g of GLYPHS) for (const style of STYLES) {
  const svg = renderIcon(g, { style, uid: 'x-uid' }), e = validateSvg(svg), h = createHash('sha1').update(bare(svg)).digest('hex');
  if (e.length) bad.push(`${g.id}/${style}: ${e}`); if (!/viewBox="0 0 24 24"/.test(svg)) bad.push(`${g.id}/${style}: viewBox`); if (/<image/.test(svg)) bad.push(`${g.id}/${style}: raster`);
  if (art.has(h)) bad.push(`${g.id}/${style} duplicates ${art.get(h)}`); art.set(h, `${g.id}/${style}`); if (!buildLayers(g, { style }).layers.length) bad.push(`${g.id}/${style}: no layers`); svgs++;
}
const motions = new Set<string>(), verbs = new Set<string>(), profiles = new Set<string>(); let loops = 0;
for (const g of GLYPHS) {
  const m = motionOf(g), s = soundOf(g); motions.add(JSON.stringify([m.tracks, m.duration, m.easing])); verbs.add(g.anim.split(':')[0]); profiles.add(s.profileId); if (ambient(m)) loops++;
  for (const t of m.tracks) { if (t.keys[0][0] !== 0 || t.keys.at(-1)![0] !== 1) bad.push(`${g.id}: motion has no start or end`); if (t.keys.some((k, i) => i && k[0] < t.keys[i - 1][0])) bad.push(`${g.id}: keyframes out of order`); const [a, b] = [t.keys[0][1], t.keys.at(-1)![1]]; if (t.prop !== 'draw' && a !== b && !(t.prop === 'rotate' && Math.abs(b - a) % 45 < .01) && !g.anim.startsWith('mesh')) bad.push(`${g.id}: ${t.part} ${t.prop} does not return to rest`); }
  for (const p of [s.profileId, ...Object.values(s.states ?? {})]) { profiles.add(p); for (const x of ['ogg', 'mp3']) if (!existsSync(`public/sounds/hover/${p}.${x}`)) bad.push(`${g.id}: sound ${p}.${x} missing`); }
}
let files = 0;
for (const g of GLYPHS) for (const f of FORMATS) { const src = generate(g, f, { style: 'layered', motion: FORMAT_INFO[f].animated ? motionOf(g) : null }); files++; if (src.length < 40 || /NaN|\[object/.test(src)) bad.push(`${g.id}/${f}: broken output`); if (['jsx', 'tsx', 'react-animated'].includes(f)) await transform(src, { loader: 'tsx' }).catch((e: Error) => bad.push(`${g.id}/${f}: ${e.message.split('\n')[0]}`)); }
const names = new Set<string>(); for (const g of GLYPHS) for (const style of STYLES) for (const l of buildLayers(g, { style }).layers) { names.add(l.name); if (!/^[A-Z][A-Za-z]+(-[A-Z][A-Za-z]+)*$/.test(l.name)) bad.push(`${g.id}/${style}: layer ${l.name}`); }
const n = (v: number) => v.toLocaleString('en'), row = (a: string, b: string | number) => `| ${a} | ${typeof b === 'number' ? n(b) : b} |`;
const md = `# Icon library audit

Written by \`npm run audit\`. Every number is counted from the source, not typed in.

| Measure | Count |
| --- | --- |
${[row('Unique icon concepts (original drawings)', originals.length), row('of which added in the second drawing pass', added.size), row('Badge versions of a concept (counted apart)', GLYPHS.length - originals.length), row('Icons in the library', GLYPHS.length), row('Visual styles', STYLES.length), row('SVG assets', svgs), row('Categories', CATEGORIES.length), row('Icons with their own motion', GLYPHS.length), row('Movements in the engine that are used', verbs.size), row('Distinct keyframe sets', motions.size), row('Icons that keep moving while Motion is on', loops), row('Icons that play once as they appear', GLYPHS.length - loops), row('Icons with a sound', GLYPHS.length), row('Synthesized sounds in use', profiles.size), row('Icons with separate sounds for two states', Object.keys(SOUND_STATES).length), row('Code exports generated and checked', files), row('Layer names in use', names.size), row('Validation errors', bad.length)].join('\n')}

## Originals per category

| Category | Originals | Added in this pass |
| --- | --- | --- |
${CATEGORIES.map((c) => { const l = originals.filter((g) => g.category === c); return `| ${c} | ${l.length} | ${l.filter((g) => added.has(g.id)).length} |`; }).join('\n')}
`;
writeFileSync('docs/icon-audit.md', md); console.log(md.split('## Originals')[0]); if (bad.length) { console.error(bad.slice(0, 20).join('\n')); process.exit(1); }
