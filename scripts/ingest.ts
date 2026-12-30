/** Validates every icon in every style, then prepares the database: its collections and indexes. Fails loudly on any bad or duplicate asset. The icons themselves are served from the code. */
import { GLYPHS, STYLES, optimize, renderIcon, validateSvg } from '@gr8rstudio/core';
import { closeDb, ping, SHAPE, storageMode } from '../lib/server/db';
const seen = new Map<string, string>(), errors: string[] = []; let assets = 0;
for (const g of GLYPHS) for (const s of STYLES) {
  const svg = renderIcon(g, { style: s, uid: 'x' }), bad = validateSvg(svg); assets++;
  if (bad.length) errors.push(`${g.id}/${s}: ${bad.join(', ')}`);
  const key = svg.replace(/x-[\w-]+/g, ''), dup = seen.get(key);
  if (dup) errors.push(`${g.id}/${s} is identical to ${dup}`); seen.set(key, `${g.id}/${s}`);
  if (validateSvg(optimize(svg)).length) errors.push(`${g.id}/${s}: optimizer broke the file`);
}
if (errors.length) { console.error(errors.slice(0, 40).join('\n')); console.error(`${errors.length} problems, the database was not touched.`); process.exit(1); }
await ping(); await closeDb();
console.log(`Database ready (${storageMode()}, shape ${SHAPE}).`);
console.log(`${GLYPHS.length} icons (${GLYPHS.filter((g) => g.kind === 'glyph').length} designs, ${GLYPHS.filter((g) => g.kind === 'pair').length} symbols in frames, ${GLYPHS.filter((g) => g.kind === 'badge').length} status versions) x ${STYLES.length} styles = ${assets} unique SVG assets, all valid.`);
process.exit(0);
