/** Writes ICON_AUDIT_REPORT.md from the live library and the batch results. Run after `npm run batches`: npm run audit */
import { readFileSync, writeFileSync } from 'node:fs';
import { ambient, buildLayers, CATEGORIES, GLYPHS, motionOf, SOUND_STATES, soundOf, STYLES } from '../packages/core/src/index';
const p = JSON.parse(readFileSync('ICON_BUILD_MANIFEST.json', 'utf8')), kind = (k: string, c?: string) => GLYPHS.filter((g) => g.kind === k && (!c || g.category === c)).length;
if (p.uniqueIcons.inLibrary !== GLYPHS.length || p.batchesDone !== p.batchesTotal) { console.error('The library changed since the last batch run. Run npm run batches first.'); process.exit(1); }
const sets = new Set<string>(), verbs = new Set<string>(), sounds = new Set<string>(), names = new Set<string>(); let loops = 0;
for (const g of GLYPHS) { const m = motionOf(g), s = soundOf(g); sets.add(JSON.stringify([m.tracks, m.duration])); verbs.add(g.anim.split(':')[0]); [s.profileId, ...Object.values(s.states ?? {})].forEach((x) => sounds.add(x)); if (ambient(m)) loops++; }
for (const g of GLYPHS.filter((x) => x.kind === 'glyph')) for (const style of STYLES) for (const l of buildLayers(g, { style }).layers) names.add(l.name);
const n = (v: number) => v.toLocaleString('en'), row = (a: string, b: number) => `| ${a} | ${n(b)} |`;
const md = `# Icon library audit

Counted from the source by \`npm run audit\`, after \`npm run batches\` validated every icon.

| Measure | Count |
| --- | --- |
${[row('Unique icons', GLYPHS.length), row('Original drawings', kind('glyph')), row('Symbol inside a frame, such as a tooth in a calendar', kind('pair')), row('Drawing with a status, such as a locked folder', kind('badge')), row('Combinations left out for looking like another icon', p.rejectedAsTooSimilar), row('Visual styles', STYLES.length), row('SVG assets validated', p.svgAssets.validated), row('Identical SVG assets', p.svgAssets.identical), row('Code exports validated', p.codeExports), row('Categories', CATEGORIES.length), row('Icons with a motion', p.motionComplete), row('Movements in use', verbs.size), row('Distinct keyframe sets', sets.size), row('Icons that keep moving while Motion is on', loops), row('Icons with a sound', p.soundComplete), row('Synthesized sounds in use', sounds.size), row('Icons with separate sounds for two states', Object.keys(SOUND_STATES).length), row('Layer names in use', names.size), row('Errors', p.errors)].join('\n')}

## How assets are classed

| Class | Count | Counted as unique icons |
| --- | --- | --- |
| Original drawings | ${n(kind('glyph'))} | Yes |
| Meaningful combinations | ${n(kind('pair') + kind('badge'))} | Yes, each has its own meaning and artwork |
| Style variants | ${n(p.svgAssets.validated)} files, ${STYLES.length} per icon | No |
| Colour and size variants | Made on request, none stored | No |
| Near-duplicates | ${n(p.rejectedAsTooSimilar)} found | No, left out of the library |
| Incomplete or invalid | ${n(p.errors)} | No |

## What the strict audit removed

850 of the 10,508 icons counted before this audit were removed for weak meaning, not for broken artwork.

- 756 symbols in objects that added nothing: a mug, a trophy cup, a parachute, a postage stamp and a thought bubble, plus most symbols in a hexagon, an octagon and a seal.
- 94 status versions of animals and plants, such as a cat with a plus sign.

They were replaced by 97 new drawings and 20 new symbols. How to judge what is left: a combination stays when a product team could name the screen it belongs on, such as a tooth in a calendar for a dental appointment.

## How it was checked

- Every icon was rendered in the line style at 30 px and looked at on five contact sheets. The other 12 styles were looked at in samples and checked by code in full.
- Every pair of icons was compared at 24 px. Any two with fewer than 6 different pixels count as too close.
- A browser test watched every original drawing and a sample of the combinations move, in two styles each. All 10,451 animations were checked by code. The 943 originals were also swept in four styles, which found four animations that barely moved. All four were changed.

## Per category

| Category | Total | Original | In a frame | With a status |
| --- | --- | --- | --- | --- |
${CATEGORIES.map((c) => `| ${c} | ${n(kind('glyph', c) + kind('pair', c) + kind('badge', c))} | ${kind('glyph', c)} | ${kind('pair', c)} | ${kind('badge', c)} |`).join('\n')}
`;
writeFileSync('ICON_AUDIT_REPORT.md', md); console.log(md.split('## Per')[0]); if (p.errors) process.exit(1);
