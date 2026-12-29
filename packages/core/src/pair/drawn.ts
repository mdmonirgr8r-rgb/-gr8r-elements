import type { Shape } from '../types';
import { inked, minus, region } from '../solid';
import { arcs } from './arcs';
import { BADGES, type Badge } from './badges';
import { clearOf, GAP, lay, prepare, SW, within, type Drawing, type Pair } from './kit';
import { subs } from './path';
/** Marks a drawing as open towards something in front of it. The clear space itself is worked out from what stands there. */
const FRONT = 'M0 0H24V24H0Z';
const tidy = <T extends object>(q: T): T => { for (const k of Object.keys(q) as (keyof T)[]) if (q[k] === undefined) delete q[k]; return q; };
/** A drawing fitted to the grid, in the form every style and every exporter reads. */
export const settled = (raw: Drawing, told?: Parameters<typeof prepare>[1]): Shape => {
  const { over, front, still, r, k, ...q } = prepare(raw, told); void still; void r; void k;
  return tidy(over || front ? { ...q, k: FRONT, o: over, g: front, ho: q.o, hg: q.g, p: 1 as const } : { ...q, p: 1 as const });
};
const solids = new Map<string, string | undefined>();
/** The solid part of a status, with its own openings taken out. */
export const solidOf = (key: string): string | undefined => { if (!solids.has(key)) { const b = BADGES[key]; solids.set(key, b.cut ? arcs(minus(region(b.solid), inked(b.cut, SW))) : b.solid); } return solids.get(key); };
/** A drawing with a status in its corner. The status is the same master in every icon and every style. */
export const statused = (host: Shape, key: string): Shape => { if (host.k) throw new Error(`a drawing with something in front cannot carry ${key}`); const { o, g, ...q } = host; return tidy({ ...q, ho: o, hg: g, k: FRONT, o: BADGES[key].stroke, g: solidOf(key), m: key }); };
/** How many strokes and solid pieces a status has, for the motion that aims at them. */
export const statusParts = (key: string): [number, number] => { if (!BADGES[key]) throw new Error(`no master for ${key}`); return [subs(BADGES[key].stroke).length, subs(solidOf(key)).length]; };
const kept = new WeakMap<Shape, Map<number, Pair>>();
/** The outline and the solid of a drawing. Null for a drawing that never went through `settled`. */
export function pairOf(q: Shape, w = SW): Pair | null {
  if (!q.p) return null; let l = kept.get(q); if (!l) kept.set(q, l = new Map()); let r = l.get(w); if (r) return r;
  const { m, k, ho, hg, o, g, u, p, ...rest } = q; void u; void p; const badge: Badge | undefined = m ? BADGES[m] : undefined, front = !m && k;
  r = lay((k ? { ...rest, o: ho, g: hg, ...(front ? { over: o, front: g } : {}) } : { ...rest, o, g }) as Drawing, badge, w); if (l.size > 6) l.clear(); l.set(w, r); return r;
}
/** Whether a point lies in the space a status keeps clear. */
export const nearBadge = (key: string) => { const room = clearOf(BADGES[key], GAP + SW / 2); return (x: number, y: number) => within(room, x, y); };
const long = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The hands of a clock drawn as one bent line become two hands that turn about the same pin. The long one comes first. */
export const twoHands = (q: Shape): Shape => (q.d ? { ...q, d: q.d.replace(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)(?=M|$)/, (_, ...n: string[]) => { const [ax, ay, x, y, bx, by] = n.map(Number), A = `M${x} ${y}L${ax} ${ay}`, B = `M${x} ${y}L${bx} ${by}`; return long([ax, ay], [x, y]) >= long([bx, by], [x, y]) ? A + B : B + A; }) } : q);
