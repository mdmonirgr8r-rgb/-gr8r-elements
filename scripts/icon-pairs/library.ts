import { GLYPHS } from '../../packages/core/src/index';
import { A } from '../../packages/core/src/glyphs/a'; import { B } from '../../packages/core/src/glyphs/b'; import { C } from '../../packages/core/src/glyphs/c'; import { D } from '../../packages/core/src/glyphs/d'; import { E } from '../../packages/core/src/glyphs/e'; import { F } from '../../packages/core/src/glyphs/f'; import { G } from '../../packages/core/src/glyphs/g';
import { FRAMES } from '../../packages/core/src/glyphs/frames'; import { INNER, MARKS } from '../../packages/core/src/glyphs/marks'; import { behind, snug } from '../../packages/core/src/glyphs/index';
import type { Shape } from '../../packages/core/src/types';
import { box, grow, inked, join, minus, region, size, type Region } from '../../packages/core/src/solid';
import { BADGES, type Badge } from './badges'; import { SW, within, build, swell, type Drawing, type Pair } from './kit'; import { move } from './path'; import { AWAY, FRAME, MARK, PATCH, REDRAW } from './redraw';
export const own = new Map<string, Shape>(); for (const group of [A, B, C, D, E, F, G]) for (const list of Object.values(group)) for (const [id, , shape] of list) own.set(id, shape);
const frames = new Map(FRAMES.map((f) => [f.id, f])), marks = new Map(MARKS.map((m) => [m.id, m]));
export interface Item { id: string; name: string; kind: 'glyph' | 'badge' | 'pair'; category: string; badge?: string; base?: string; frame?: string; q: () => Drawing }
const clean = (q: Shape): Drawing => { const { u, ho, hg, ...rest } = q; void u; void ho; void hg; return rest as Drawing; };
export const drawing = (id: string): Drawing => REDRAW[id] ?? { ...clean(own.get(id)!), ...PATCH[id] };
export const hosted = (id: string): Drawing => (AWAY[id] ? { ...drawing(id), ...AWAY[id] } : REDRAW[id] ? clean(behind(id, REDRAW[id])) : clean(behind(id, { ...own.get(id)!, ...PATCH[id] })));
/** The largest size at which the symbol keeps a clear 1.5 from every line of its frame. */
const spaces = new Map<string, Region>();
const fit = (frame: string, mark: string, shape: Drawing, d: string | undefined, s: string | undefined, x: number, y: number, most: number) => {
  let free = spaces.get(frame); const body = region(shape.b), own = region(shape.s), at = [x * 1e4, y * 1e4];
  if (!free) { const f = FRAME[frame]?.free, home = shape.s && within(own, x, y) ? own : body; free = f ? minus(box(2, 2, 20, 20), grow(body, 2.2)) : minus(grow(home, -2.2), inked([shape.d, home === body ? shape.s : '', shape.o].filter(Boolean).join(''), SW + 2.9)); spaces.set(frame, free); } void at;
  // The symbol may move a little if that lets it be larger.
  let best = 0, bx = x, by = y; for (const [dx, dy] of [[0, 0], [0, -.5], [0, .5], [0, -1], [0, 1], [-.4, 0], [.4, 0]]) for (let k = Math.min(most, 1.14); k > Math.max(.5, best + .035); k -= .03) { const ink = join(inked(move(d, x + dx, y + dy, k), SW), region(move(s, x + dx, y + dy, k))); if (size(minus(ink, free)) < .06) { best = k; bx = x + dx; by = y + dy; break; } }
  if (!best) { tight.push(`${frame}-${mark}`); best = snug.get(`${frame}-${mark}`) ?? most; } sizes.set(`${frame}-${mark}`, +best.toFixed(2)); return [+best.toFixed(2), bx, by] as const;
};
export const tight: string[] = [], sizes = new Map<string, number>();
export const framed = (frame: string, mark: string): Drawing => {
  const f = frames.get(frame)!, m = marks.get(mark)!, redo = MARK[mark], shape = swell(FRAME[frame]?.shape ?? (f.shape as Drawing)), [x, y, most] = FRAME[frame]?.at ?? f.at, d = redo ? redo.d : INNER[mark] ? undefined : m.d, s = redo ? redo.f : INNER[mark] ? INNER[mark][1] : m.f, alone = f.free || FRAME[frame]?.free, D = alone ? 'o' : 'd', S = alone ? 'g' : 'f', [k, X, Y] = fit(frame, mark, shape, d, s, x, y, most * (redo?.k ?? 1));
  return { ...shape, [D]: [shape[D], move(d, X, Y, k)].filter(Boolean).join('') || undefined, [S]: [shape[S], move(s, X, Y, k)].filter(Boolean).join('') || undefined };
};
export const ITEMS: Item[] = GLYPHS.map((g) => { const base = { id: g.id, name: g.name, kind: g.kind, category: g.category, base: g.base, frame: g.frame }; if (g.kind === 'badge') { const key = g.id.slice(g.base!.length + 1); return { ...base, badge: key, q: () => hosted(g.base!) }; } if (g.kind === 'pair') return { ...base, q: () => framed(g.frame!, g.id.slice(g.frame!.length + 1)) }; return { ...base, q: () => drawing(g.id) }; });
export const make = (i: Item): Pair => { const b: Badge | undefined = i.badge ? BADGES[i.badge] : undefined; if (i.badge && !b) throw new Error(`no master for ${i.badge}`); return build(i.q(), b); };
