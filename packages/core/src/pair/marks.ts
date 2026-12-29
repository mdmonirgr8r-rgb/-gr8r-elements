import { grow, inked, join, minus, region, type Region } from '../solid';
import { arcs } from './arcs';
import { poly } from './path';
/** Small symbols for the inside of an object, in a nine unit box around 0,0. Every bar is at least 1.4 and every opening at least 1.1, so they stay open at 24 pixels. */
const n = (x: number) => +x.toFixed(3);
const c = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}A${r} ${r} 0 1 1 ${n(x + r)} ${n(y)}A${r} ${r} 0 1 1 ${n(x - r)} ${n(y)}Z`;
const oval = (x: number, y: number, a: number, b: number) => `M${n(x - a)} ${n(y)}A${a} ${b} 0 1 1 ${n(x + a)} ${n(y)}A${a} ${b} 0 1 1 ${n(x - a)} ${n(y)}Z`;
const rect = (x: number, y: number, w: number, h: number, r: number) => poly([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]]);
/** A solid with lines taken out of it. */
const less = (d: string, lines: string, w = 1.1, holes = '') => arcs(minus(minus(region(d), inked(lines, w)), region(holes)));
const both = (...l: (string | Region)[]) => arcs(join(...l.map((d) => (typeof d === 'string' ? region(d) : d))));
const thin = (d: string, w: number) => arcs(inked(d, w));
const tilt = (a: number, b: number, deg: number) => { const t = deg * Math.PI / 180; return Array.from({ length: 72 }, (_, i) => { const u = i * Math.PI / 36, x = a * Math.cos(u), y = b * Math.sin(u); return `${i ? 'L' : 'M'}${n(x * Math.cos(t) - y * Math.sin(t))} ${n(x * Math.sin(t) + y * Math.cos(t))}`; }).join('') + 'Z'; };
const mirror = (d: string) => d + ' ' + d.replace(/([MLHVCAZ])([^MLHVCAZ]*)/g, (_, k: string, r: string) => { const v = r.trim().split(/[\s,]+/).filter(Boolean).map(Number); if (k === 'Z') return 'Z'; if (k === 'V') return k + r; if (k === 'A') { const o: number[] = []; for (let i = 0; i < v.length; i += 7) o.push(v[i], v[i + 1], v[i + 2], v[i + 3], 1 - v[i + 4], -v[i + 5], v[i + 6]); return k + o.join(' '); } return k + (k === 'H' ? v.map((x) => -x) : v.map((x, i) => (i % 2 ? x : -x))).join(' '); });
const hex = poly(Array.from({ length: 6 }, (_, i): [number, number, number] => [4.7 * Math.sin(i * Math.PI / 3), -4.7 * Math.cos(i * Math.PI / 3), .7]));
const front = region(c(1.7, 1.6, 2.95));
export const MARK: Record<string, { d?: string; f?: string; k?: number }> = {
  bike: { f: thin(c(-2.75, 1.7, 1.75) + c(2.75, 1.7, 1.75) + 'M-2.75 1.7L-1.35 -1.75H1.75M2.75 1.7L1.2 -3H2.6M-2.1 -3H-1', 1.15) },
  cake: { f: both(less('M-4.4 4.1V.6A1.4 1.4 0 0 1 -3 -.8H3A1.4 1.4 0 0 1 4.4 .6V4.1Z', 'M-5 1.5C-3.7 1.5 -3.7 2.4 -2.4 2.4S-1.2 1.5 0 1.5S1.2 2.4 2.4 2.4S3.7 1.5 5 1.5', .95), region(thin('M0 -2.1V-.6', 1.2)), oval(0, -3.9, .75, 1)) },
  at: { f: thin(c(0, 0, 1.6) + 'M1.6 -1.7V.6A1.35 1.35 0 0 0 4.3 .4V0A4.3 4.3 0 1 0 2.4 3.57', 1.25) },
  atom: { f: thin(tilt(4.7, 2.05, 45) + tilt(4.7, 2.05, -45), 1.25) },
  bug: { f: both(oval(0, 1, 2.3, 3.4), region(thin(mirror('M-4.3 -1.7L-1.8 -.3M-4.6 1.4H-1.8M-4.2 4.4L-1.6 2.9M-1.6 -4.1L-.8 -1.9'), 1.15))) },
  barcode: { f: rect(-4.6, -3.6, 1.3, 7.2, .4) + rect(-2.15, -3.6, 1.3, 7.2, .4) + rect(.3, -3.6, 1.9, 7.2, .4) + rect(3.35, -3.6, 1.3, 7.2, .4) },
  layers: { f: poly([[0, -4.4, .8], [4.8, -1.6, .8], [0, 1.2, .8], [-4.8, -1.6, .8]]), d: 'M-3.9 1.9L0 4.1L3.9 1.9' },
  battery: { f: less(rect(-4.7, -2.8, 7.9, 5.6, 1.5), '', 1, rect(-3.3, -1.4, 3.1, 2.8, .4)) + rect(3.9, -1.1, 1, 2.2, .5) },
  bluetooth: { f: thin('M-3.1 -2.6L3.1 2.6L0 5V-5L3.1 -2.6L-3.1 2.6', 1.25) },
  book: { f: mirror('M-.6 -2.5C-1.7 -3.3 -3 -3.7 -4.2 -3.7A.5 .5 0 0 0 -4.7 -3.2V2.4A.5 .5 0 0 0 -4.2 2.9C-3 2.9 -1.7 3.3 -.6 4.1Z') },
  brain: { f: mirror('M-.6 -3.2A1.7 1.7 0 0 0 -3.7 -2.6A2.2 2.2 0 0 0 -4.3 .9A2 2 0 0 0 -3 3.6A1.6 1.6 0 0 0 -.6 3.4Z') },
  globe: { f: less(c(0, 0, 4.9), 'M-.75 -5.4A10 10 0 0 0 -.75 5.4M.75 -5.4A10 10 0 0 1 .75 5.4M-5.5 0H5.5', .95) },
  database: { f: less('M-3.3 -3.2A3.3 1.6 0 0 1 3.3 -3.2V3.2A3.3 1.6 0 0 1 -3.3 3.2Z', 'M-1.9 -1.2A4.2 2.2 0 0 0 1.9 -1.2M-1.9 1.8A4.2 2.2 0 0 0 1.9 1.8', 1.05) },
  trophy: { f: 'M-2.4 -4.6H2.4V-1.2A2.4 2.4 0 0 1 -2.4 -1.2Z' + rect(-2.3, 3.2, 4.6, 1.5, .5), d: 'M0 1V3.6' + mirror('M-2.4 -3.4H-4.4C-4.4 -1.9 -3.6 -.9 -2.2 -.7') },
  balloon: { f: both(oval(0, -1.5, 3.2, 3.4), poly([[0, 1.2], [1.4, 3, .35], [-1.4, 3, .35]]), region(thin('M0 2.8C1 3.5 -.9 4 .1 4.8', 1.1))) },
  film: { f: less(rect(-4.7, -3.8, 9.4, 7.6, 1.5), '', 1, rect(-3.6, -2.5, 1.3, 1.6, .3) + rect(-3.6, .9, 1.3, 1.6, .3) + rect(2.3, -2.5, 1.3, 1.6, .3) + rect(2.3, .9, 1.3, 1.6, .3) + poly([[-1, -1.8, .3], [1.5, 0, .3], [-1, 1.8, .3]])) },
  microscope: { f: poly([[-3.1, -3.7, .7], [-.8, -4.6, .7], [1.1, -.1, .7], [-1.2, .8, .7]]), d: 'M1.1 -2.4A3.4 3.4 0 0 1 2.2 4.1M-3.7 4.1H3.9' },
  bag: { f: poly([[-3.7, -1.9, .9], [3.7, -1.9, .9], [4.2, 4.6, 1.4], [-4.2, 4.6, 1.4]]), d: 'M-1.8 -1.7V-2.4A1.8 1.8 0 0 1 1.8 -2.4V-1.7' },
  leaf: { f: less('M-3.2 3.2C-5 -1.6 -1.4 -4.7 3.9 -4.5A.6 .6 0 0 1 4.5 -3.9C4.7 1.4 1.6 5 -3.2 3.2Z', 'M-1.6 1.6L1.2 -1.2', 1.1), d: 'M-4.4 4.4L-3 3' },
  coins: { f: arcs(minus(region(c(-1.9, -1.8, 2.8)), grow(front, 1.15))) + arcs(front) },
  ruler: { f: less(poly([[4.8, 2.1, .7], [-2.1, -4.8, .7], [-4.8, -2.1, .7], [2.1, 4.8, .7]]), 'M2.7 0L1.3 1.4M0 -2.7L-1.4 -1.3', 1.1) },
  tree: { f: poly([[0, -4.9, .4], [2.6, -1.2, .45], [1.5, -1.2, .2], [4.4, 2.5, .6], [.8, 2.5, 0], [.8, 4.7, .4], [-.8, 4.7, .4], [-.8, 2.5, 0], [-4.4, 2.5, .6], [-1.5, -1.2, .2], [-2.6, -1.2, .45]]), k: 1.2 },
  tent: { f: less(poly([[0, -4.3, .5], [4.9, 3.7, .7], [-4.9, 3.7, .7]]), 'M0 2V4.6', .8, 'M0 0L1.7 4.4H-1.7Z') },
  building: { f: less(poly([[-4, -4.6, .9], [.9, -4.6, .9], [.9, -1, .3], [4.1, -1, .9], [4.1, 4.6, .9], [-4, 4.6, .9]]), 'M-2.4 -2.4H-.7M-2.4 0H-.7M-2.4 2.4H-.7M2.5 1.2V2.6', 1.1) },
  info: { d: 'M-1.3 -.5H0V3.9M-1.8 3.9H1.8', f: c(0, -3.5, 1) },
  box: { f: less(hex, 'M0 .1V2.9M0 .1L-2.5 -1.35M0 .1L2.5 -1.35', 1.1) },
  beer: { f: less(both(rect(-4.2, -3, 6.2, 7.6, 1.1), c(-2.9, -3, 1.4), c(-.9, -3.4, 1.5), c(1, -3, 1.3)), 'M-2.1 -.4V2.3M.1 -.4V2.3', 1.05), d: 'M2 -1.2H2.9A1.5 1.5 0 0 1 4.4 .3V1.2A1.5 1.5 0 0 1 2.9 2.7H2' },
  diamond: { f: less(poly([[-2.7, -4.1, .7], [2.7, -4.1, .7], [4.9, -1.1, .7], [0, 4.6, .8], [-4.9, -1.1, .7]]), 'M-2.6 -1.2H2.6', 1.1) },
  ball: { f: less(c(0, 0, 4.7), 'M-2.6 -2.6A3.9 3.9 0 0 1 -2.6 2.6M2.6 -2.6A3.9 3.9 0 0 0 2.6 2.6', 1.1) },
  gift: { f: rect(-4.6, -2, 4, 2.1, .6) + rect(.6, -2, 4, 2.1, .6) + rect(-3.9, 1.2, 3.3, 3.4, .7) + rect(.6, 1.2, 3.3, 3.4, .7), d: mirror('M-.1 -2.6C-1.1 -2.6 -2.2 -2.9 -2.2 -3.7C-2.2 -4.6 -.6 -4.6 -.1 -2.6') },
  receipt: { f: less('M-3.4 -4.1A.6 .6 0 0 1 -2.8 -4.7H2.8A.6 .6 0 0 1 3.4 -4.1V4.4L1.7 3.4L0 4.4L-1.7 3.4L-3.4 4.4Z', 'M-1.4 -2.3H1.4M-1.4 .3H.2', 1.1) },
  burger: { f: 'M-4.5 -1.8C-4.5 -4.4 -2 -4.6 0 -4.6C2 -4.6 4.5 -4.4 4.5 -1.8A.4 .4 0 0 1 4.1 -1.4H-4.1A.4 .4 0 0 1 -4.5 -1.8ZM-4.5 2.8A.5 .5 0 0 1 -4 2.3H4A.5 .5 0 0 1 4.5 2.8A1.8 1.8 0 0 1 2.7 4.6H-2.7A1.8 1.8 0 0 1 -4.5 2.8Z', d: 'M-3.9 .45H3.9' },
  rain: { f: 'M-2.2 1.3A2.6 2.6 0 0 1 -2.4 -3.9A3.1 3.1 0 0 1 3.3 -2.9A2.15 2.15 0 0 1 2.7 1.3Z', d: 'M-1.3 3.1L-1.8 4.3M1.7 3.1L1.2 4.3' },
  printer: { f: rect(-2.7, -4.6, 5.4, 1.8, .5) + arcs(minus(region(rect(-4.8, -1.7, 9.6, 5, 1.3)), region(rect(-3.55, .4, 7.1, 5, .4)))) + rect(-2.4, 1.5, 4.8, 3.1, .6) },
  abc: { d: 'M-3.4 4.1L0 -4.2L3.4 4.1M-2.2 1.4H2.2' },
  dumbbell: { f: both(rect(-4, -3.2, 2, 6.4, .7), rect(-5.1, -1.6, 1.8, 3.2, .6), rect(2, -3.2, 2, 6.4, .7), rect(3.3, -1.6, 1.8, 3.2, .6)), d: 'M-2 0H2' },
  sun: { f: c(0, 0, 2), d: Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a); return `M${n(3.9 * x)} ${n(3.9 * y)}L${n(4.5 * x)} ${n(4.5 * y)}`; }).join('') },
};
