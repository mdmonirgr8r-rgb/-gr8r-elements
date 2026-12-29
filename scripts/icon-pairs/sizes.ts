/** Works out how large each symbol sits in each frame and writes packages/core/src/pair/sizes.ts. Run after changing a frame or a symbol: npx tsx scripts/icon-pairs/sizes.ts */
import { writeFileSync } from 'node:fs';
import { box, grow, inked, join, minus, region, size, type Region } from '../../packages/core/src/solid';
import { FRAMES } from '../../packages/core/src/glyphs/frames'; import { GLYPHS, frameOf, markOf } from '../../packages/core/src/glyphs/index';
import { SW, within, type Drawing } from '../../packages/core/src/pair/kit'; import { move } from '../../packages/core/src/pair/path'; import { FRAME } from '../../packages/core/src/pair/redraw';
const spaces = new Map<string, Region>(), tight: string[] = [];
/** The largest size at which the symbol keeps a clear 1.5 from every line of its frame. */
const fit = (frame: string, shape: Drawing, d: string | undefined, s: string | undefined, x: number, y: number, most: number): number[] => {
  let free = spaces.get(frame); if (!free) { const body = region(shape.b), own = region(shape.s), f = FRAME[frame]?.free, home = shape.s && within(own, x, y) ? own : body; free = f ? minus(box(2, 2, 20, 20), grow(body, 2.2)) : minus(grow(home, -2.2), inked([shape.d, home === body ? shape.s : '', shape.o].filter(Boolean).join(''), SW + 2.9)); spaces.set(frame, free); }
  // The symbol may move a little if that lets it be larger.
  let best = 0, bx = 0, by = 0; for (const [dx, dy] of [[0, 0], [0, -.5], [0, .5], [0, -1], [0, 1], [-.4, 0], [.4, 0]]) for (let k = Math.min(most, 1.14); k > Math.max(.5, best + .035); k -= .03) { const ink = join(inked(move(d, x + dx, y + dy, k), SW), region(move(s, x + dx, y + dy, k))); if (size(minus(ink, free)) < .06) { best = k; bx = dx; by = dy; break; } }
  return best ? [+best.toFixed(2), bx, by] : [];
};
/** Pairs that came out too alike at 24 px. These are drawn as large as their frame allows, so the difference shows. Found by npm run near-duplicates. */
const LARGE = new Set('cloud-star cloud-play cloud-bolt love-play love-bolt laptop-star laptop-bolt presentation-tree presentation-bolt van-fish van-play van-database van-burger van-tent van-lungs van-gear van-chip presentation-building presentation-calculator presentation-bandage presentation-ruler cloud-wrench cloud-hammer cloud-cross browser-alert browser-info capture-drop capture-tree laptop-drop laptop-tree laptop-bell presentation-tree presentation-bell'.split(' '));
const rows = new Map<string, string[]>(); for (const g of GLYPHS) { if (g.kind !== 'pair') continue; const mark = g.id.slice(g.frame!.length + 1), fr = FRAMES.find((f) => f.id === g.frame)!, F = frameOf(fr), m = markOf(mark), [x, y, most] = F.at, r = fit(fr.id, F.shape, m.d, m.f, x, y, most * m.k), big = LARGE.has(g.id) ? fit(fr.id, F.shape, m.d, m.f, x, y, 1.14) : r; if (!r.length) tight.push(g.id); else { const at = big[0] > r[0] ? big : r; rows.set(fr.id, [...(rows.get(fr.id) ?? []), `${mark} ${at[1] || at[2] ? at.join(',') : at[0]}`]); } }
writeFileSync('packages/core/src/pair/sizes.ts', `/** Size of each symbol in each frame, and how far it moves off its spot. Written by scripts/icon-pairs/sizes.ts. */\nexport const SIZES = \`${[...rows].map(([k, l]) => `${k}: ${l.join(' ')}`).join('|')}\`;\n`); console.log([...rows.values()].flat().length, 'sizes,', tight.length, 'left at their authored size', tight.slice(0, 10).join(' '));
