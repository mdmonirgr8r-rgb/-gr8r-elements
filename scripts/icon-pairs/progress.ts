import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { ITEMS } from './library'; import { AWAY, REDRAW, PATCH } from '../../packages/core/src/pair/redraw';
/** npx tsx progress.ts dir : writes PROGRESS.md from what is really on disk. */
const dir = process.argv[2], rows = new Map(readdirSync(dir).filter((f) => /^part-.*json$/.test(f)).flatMap((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as { id: string; m: string[]; notes: string[] }[]).map((r) => [r.id, r])), twins = new Map<string, string[]>();
for (const f of readdirSync(dir).filter((f) => /^twins-.*json$/.test(f))) for (const [a, b] of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as [string, string][]) { twins.set(a, [...(twins.get(a) ?? []), b]); twins.set(b, [...(twins.get(b) ?? []), a]); }
const type = { glyph: 'base', pair: 'symbol in object', badge: 'with badge' } as Record<string, string>; let done = 0, blocked = 0; const lines = ITEMS.map((i) => {
  const r = rows.get(i.id), files = existsSync(`${dir}/svg/${i.id}-fill.svg`) && existsSync(`${dir}/svg/${i.id}-line.svg`), bad = !r || !files || r.m.some((m) => m.startsWith('ERROR')), status = bad ? 'blocked' : 'done'; if (bad) blocked++; else done++;
  const n: string[] = []; if (i.kind === 'glyph' && REDRAW[i.id]) n.push('drawn anew'); else if (i.kind === 'glyph' && PATCH[i.id]) n.push('corrected'); if (i.badge && AWAY[i.base!]) n.push('details move aside'); if (twins.has(i.id)) n.push(`near duplicate of ${twins.get(i.id)!.join(', ')}`); if (r?.notes.some((x) => /gone/.test(x))) n.push('detail left out in both styles beside the badge'); return `| ${i.id} | ${type[i.kind]} | ${i.badge ?? ''} | ${status} | ${n.join('; ')} |`; });
const count = (k: string) => ITEMS.filter((i) => i.kind === k).length;
writeFileSync('PROGRESS.md', `# Icon pairs: progress\n\nTotal: ${ITEMS.length} icons. Done: ${done}. Blocked: ${blocked}. To do: ${ITEMS.length - done - blocked}. Files: ${done * 2} SVG.\n\n${count('glyph')} base drawings, ${count('pair')} symbols in an object, ${count('badge')} icons with a badge. ${twins.size} icons look almost the same as another one and are marked as duplicates; none is deleted.\n\n## How it was checked

Every file was drawn from its skeleton and rendered. The base drawings were looked at one by one at 50 to 72 px, all icons with a badge on contact sheets by object, all symbols in an object on contact sheets by symbol, and samples at 24, 48 and 500 px with the solid laid over the outline. A script measured every icon for thin walls, crumbs, gaps and artwork outside the grid. Combinations were judged by family, so there is no separate score for each file.

## Weak spots that remain

- The badge stands free beside the object instead of being inlaid: key, barcode scanner, CCTV and smoke detector.
- Busy at 24 px: postage stamp, film roll, ID badge, binder, snail, cell tower, blurred face, globe and burger inside a small object.
- Medal with a symbol: the solid is a little narrower than the outline, because the ribbon is a separate piece.
- Repeated details (dots, slots, lines) near a badge: how many stay depends on the shape of the badge. It is always the same in both styles of one icon.
- more, more-vertical, drag-handle and braille are made of dots only, so their outline files hold no stroke.

Rules, masters and the drawing code: \`scripts/icon-pairs\`. To continue after a break, read this file, then run \`run.ts\` and look at the sheets.\n\n| Name | Type | Badge | Status | Notes |\n| --- | --- | --- | --- | --- |\n${lines.join('\n')}\n`); console.log({ total: ITEMS.length, done, blocked, twins: twins.size });
