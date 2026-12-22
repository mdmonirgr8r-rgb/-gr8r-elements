/** Validate every icon in every style, then load the library into Postgres. Fails loudly on any bad or duplicate asset. */
import { GLYPHS, STYLES, optimize, renderIcon, validateSvg } from '@gr8rstudio/core';
import { getDb, ingest } from '../lib/server/db';
const seen = new Map<string, string>(), errors: string[] = []; let assets = 0;
for (const g of GLYPHS) for (const s of STYLES) {
  const svg = renderIcon(g, { style: s, uid: 'x' }), bad = validateSvg(svg); assets++;
  if (bad.length) errors.push(`${g.id}/${s}: ${bad.join(', ')}`);
  const key = svg.replace(/x-[\w-]+/g, ''), dup = seen.get(key);
  if (dup) errors.push(`${g.id}/${s} is identical to ${dup}`); seen.set(key, `${g.id}/${s}`);
  if (validateSvg(optimize(svg)).length) errors.push(`${g.id}/${s}: optimizer broke the file`);
}
if (errors.length) { console.error(errors.slice(0, 40).join('\n')); console.error(`${errors.length} problems, nothing ingested.`); process.exit(1); }
const r = await ingest(await getDb(), true);
console.log(`${r.count} icons (${GLYPHS.filter((g) => g.kind === 'glyph').length} designs, ${GLYPHS.filter((g) => g.kind === 'pair').length} symbols in frames, ${GLYPHS.filter((g) => g.kind === 'badge').length} status versions) x ${STYLES.length} styles = ${assets} unique SVG assets, all valid.`);
process.exit(0);
