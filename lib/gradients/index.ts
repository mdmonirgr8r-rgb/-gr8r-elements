import { family } from '../avatars/rig';
import { GRADIENTS, SETS, type Gradient, type Look } from './data';
export * from './data';
export type { SceneId } from './shader';
export const LIMITS = { time: [4, 40], scale: [0.4, 2.5], warp: [0, 2], angle: [-180, 180], light: [0.5, 1.8], grain: [0, 0.5], seed: [0, 99] } as const;
/** What the colored middle of a palette is called. */
export const huesOf = (g: Gradient) => [...new Set(g.look.colors.slice(1, 4).map(family))];
const TEXT = new Map(GRADIENTS.map((g) => [g.id, `${g.name} ${SETS[g.set].name} ${SETS[g.set].note} ${huesOf(g).join(' ')} animated gradient background`.toLowerCase()]));
export const findGradients = (q: string, list: readonly Gradient[] = GRADIENTS) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return list.filter((g) => w.every((x) => TEXT.get(g.id)!.includes(x))); };
const NUM = ['time', 'scale', 'warp', 'angle', 'light', 'grain', 'seed'] as const;
/** A changed look as one short word for the address, and back. Anything out of range is left out. */
export const packLook = (l: Look) => [l.colors.map((c) => c.slice(1)).join('-'), ...NUM.map((k) => +l[k].toFixed(2))].join('_');
export function readLook(s: string, base: Look): Look {
  const [c, ...n] = s.split('_'), colors = c.split('-'); if (n.length !== NUM.length || colors.length !== 5 || !colors.every((x) => /^[0-9a-f]{6}$/i.test(x))) return base;
  const o: Look = { ...base, colors: colors.map((x) => `#${x.toLowerCase()}`) }; NUM.forEach((k, i) => { const v = Number(n[i]), [a, b] = LIMITS[k]; if (Number.isFinite(v) && n[i] !== '') o[k] = Math.min(b, Math.max(a, v)); }); return o;
}
