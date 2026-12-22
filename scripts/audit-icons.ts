/** Writes docs/icon-audit.md from the live library and the batch results. Run after `npm run batches`: npm run audit */
import { readFileSync, writeFileSync } from 'node:fs';
import { ambient, buildLayers, CATEGORIES, GLYPHS, motionOf, SOUND_STATES, soundOf, STYLES } from '../packages/core/src/index';
const p = JSON.parse(readFileSync('docs/library-progress.json', 'utf8')), kind = (k: string, c?: string) => GLYPHS.filter((g) => g.kind === k && (!c || g.category === c)).length;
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

## Per category

| Category | Total | Original | In a frame | With a status |
| --- | --- | --- | --- | --- |
${CATEGORIES.map((c) => `| ${c} | ${n(kind('glyph', c) + kind('pair', c) + kind('badge', c))} | ${kind('glyph', c)} | ${kind('pair', c)} | ${kind('badge', c)} |`).join('\n')}
`;
writeFileSync('docs/icon-audit.md', md); console.log(md.split('## Per')[0]); if (p.errors) process.exit(1);
