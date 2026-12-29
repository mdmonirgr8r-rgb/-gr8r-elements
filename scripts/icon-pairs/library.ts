import { GLYPHS } from '../../packages/core/src/index';
import { A } from '../../packages/core/src/glyphs/a'; import { B } from '../../packages/core/src/glyphs/b'; import { C } from '../../packages/core/src/glyphs/c'; import { D } from '../../packages/core/src/glyphs/d'; import { E } from '../../packages/core/src/glyphs/e'; import { F } from '../../packages/core/src/glyphs/f'; import { G } from '../../packages/core/src/glyphs/g';
import { FRAMES } from '../../packages/core/src/glyphs/frames'; import { INNER, MARKS } from '../../packages/core/src/glyphs/marks'; import { behind, snug } from '../../packages/core/src/glyphs/index';
import type { Shape } from '../../packages/core/src/types';
import { BADGES, type Badge } from './badges'; import { build, type Drawing, type Pair } from './kit'; import { move } from './path'; import { AWAY, FRAME, MARK, PATCH, REDRAW } from './redraw';
export const own = new Map<string, Shape>(); for (const group of [A, B, C, D, E, F, G]) for (const list of Object.values(group)) for (const [id, , shape] of list) own.set(id, shape);
const frames = new Map(FRAMES.map((f) => [f.id, f])), marks = new Map(MARKS.map((m) => [m.id, m]));
export interface Item { id: string; name: string; kind: 'glyph' | 'badge' | 'pair'; category: string; badge?: string; base?: string; frame?: string; q: () => Drawing }
const clean = (q: Shape): Drawing => { const { u, ho, hg, ...rest } = q; void u; void ho; void hg; return rest as Drawing; };
export const drawing = (id: string): Drawing => REDRAW[id] ?? { ...clean(own.get(id)!), ...PATCH[id] };
export const hosted = (id: string): Drawing => (AWAY[id] ? { ...drawing(id), ...AWAY[id] } : REDRAW[id] ? clean(behind(id, REDRAW[id])) : clean(behind(id, { ...own.get(id)!, ...PATCH[id] })));
export const framed = (frame: string, mark: string): Drawing => {
  const f = frames.get(frame)!, m = marks.get(mark)!, redo = MARK[mark], shape = FRAME[frame]?.shape ?? (f.shape as Drawing), [x, y, most] = FRAME[frame]?.at ?? f.at, k = (snug.get(`${frame}-${mark}`) ?? most) * (redo?.k ?? 1), d = redo ? redo.d : INNER[mark] ? undefined : m.d, s = redo ? redo.f : INNER[mark] ? INNER[mark][1] : m.f, D = f.free ? 'o' : 'd', S = f.free ? 'g' : 'f';
  return { ...shape, [D]: [shape[D], move(d, x, y, k)].filter(Boolean).join('') || undefined, [S]: [shape[S], move(s, x, y, k)].filter(Boolean).join('') || undefined };
};
export const ITEMS: Item[] = GLYPHS.map((g) => { const base = { id: g.id, name: g.name, kind: g.kind, category: g.category, base: g.base, frame: g.frame }; if (g.kind === 'badge') { const key = g.id.slice(g.base!.length + 1); return { ...base, badge: key, q: () => hosted(g.base!) }; } if (g.kind === 'pair') return { ...base, q: () => framed(g.frame!, g.id.slice(g.frame!.length + 1)) }; return { ...base, q: () => drawing(g.id) }; });
export const make = (i: Item): Pair => { const b: Badge | undefined = i.badge ? BADGES[i.badge] : undefined; if (i.badge && !b) throw new Error(`no master for ${i.badge}`); return build(i.q(), b); };
