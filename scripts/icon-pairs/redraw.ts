import type { Drawing } from './kit';
import { poly, round, type V } from './path';
const n = (x: number) => +x.toFixed(3);
export const rect = (x: number, y: number, w: number, h: number, r: number) => poly([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]]);
export const c = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}A${r} ${r} 0 1 1 ${n(x + r)} ${n(y)}A${r} ${r} 0 1 1 ${n(x - r)} ${n(y)}Z`;
export const oval = (x: number, y: number, a: number, b: number) => `M${n(x - a)} ${n(y)}A${a} ${b} 0 1 1 ${n(x + a)} ${n(y)}A${a} ${b} 0 1 1 ${n(x - a)} ${n(y)}Z`;
const at = (x: number, y: number, r: number, deg: number): V => [n(x + r * Math.cos(deg * Math.PI / 180)), n(y + r * Math.sin(deg * Math.PI / 180))];
void round;
const house = (l: number, r: number, top: number) => poly([[12, 2.2, 2.3], [21.25, 8.9, 2.25], [21.25, 21.25, 2.25], [r, 21.25], [r, top, 1], [l, top, 1], [l, 21.25], [2.75, 21.25, 2.25], [2.75, 8.9, 2.25]]);
const sheet = poly([[8.5, 2.75, 2.5], [17.25, 2.75, 1.25], [20.5, 6, 1.25], [20.5, 16.25, 2.5], [8.5, 16.25, 2.5]]);
const star = (x: number, y: number, R: number, k = .52, tip = R * .1, dip = R * .08) => poly(Array.from({ length: 10 }, (_, i): [number, number, number] => [...at(x, y, i % 2 ? R * k : R, -90 + i * 36), i % 2 ? dip : tip]));
/** A four point sparkle with round tips. */
export const spark = (x: number, y: number, R: number) => { const t = R * .16, m = R * .26, a = R - t; const q = (dx: number, dy: number) => `${n(x + dx)} ${n(y + dy)}`; return `M${q(-t, -a)}A${n(t)} ${n(t)} 0 0 1 ${q(t, -a)}C${q(m, -m * 1.5)} ${q(m * 1.5, -m)} ${q(a, -t)}A${n(t)} ${n(t)} 0 0 1 ${q(a, t)}C${q(m * 1.5, m)} ${q(m, m * 1.5)} ${q(t, a)}A${n(t)} ${n(t)} 0 0 1 ${q(-t, a)}C${q(-m, m * 1.5)} ${q(-m * 1.5, m)} ${q(-a, t)}A${n(t)} ${n(t)} 0 0 1 ${q(-a, -t)}C${q(-m * 1.5, -m)} ${q(-m, -m * 1.5)} ${q(-t, -a)}Z`; };
const pine = poly([[12, 2.75, .9], [17, 9, .75], [14.4, 9, .5], [19.25, 14.25, .75], [16.4, 14.25, .5], [20.75, 18.5, .9], [3.25, 18.5, .9], [7.6, 14.25, .5], [4.75, 14.25, .75], [9.6, 9, .5], [7, 9, .75]]);
const board = rect(4.25, 4.5, 15.5, 16.75, 2.75), clip = rect(8.25, 2.75, 7.5, 4.75, 1.25);
const drum = 'M4 5.75A8 3 0 0 1 20 5.75V18.25A8 3 0 0 1 4 18.25Z';
/** Base drawings made anew for the pair set. An id that is not here is drawn from the library's own skeleton. */
export const REDRAW: Record<string, Drawing> = {
  database: { b: drum, d: 'M4 5.75A8 3 0 0 0 20 5.75M4 12A8 3 0 0 0 20 12' },
  mailbox: { b: 'M2.75 14.25V11A4.25 4.25 0 0 1 7 6.75H17A4.25 4.25 0 0 1 21.25 11V14.25A1.25 1.25 0 0 1 20 15.5H4A1.25 1.25 0 0 1 2.75 14.25Z', o: 'M11.25 15.5V21.25M16 6.75V2.75H19', d: 'M7 6.75A4.25 4.25 0 0 1 11.25 11V15.5M5.75 11.5H8.25' },
  garage: { b: house(7, 17, 12.5), o: 'M7 17H17' }, files: { x: 1, b: rect(3.5, 7.75, 12, 13.5, 2), s: sheet, d: 'M12.25 8H16.75M12.25 11.5H14.75' },
  parking: { b: rect(2.75, 2.75, 18.5, 18.5, 4.5), d: 'M9 17V7H12.5A3.25 3.25 0 0 1 12.5 13.5H9' },
  'at-sign': { o: c(12, 12, 3.75) + 'M15.75 8.25V13A2.75 2.75 0 0 0 21.25 13V12A9.25 9.25 0 1 0 17.4 19.5' },
  scissors: { o: c(6, 6.25, 2.75) + c(6, 17.75, 2.75) + 'M8.3 7.75L20.5 17.5M8.3 16.25L20.5 6.5' },
  clipboard: { b: board, s: clip, d: 'M8.5 12H15.5M8.5 16H13' }, paste: { b: board, s: clip, d: 'M12 10.75V17.25M9 14.5L12 17.5L15 14.5' },
  'id-badge': { b: rect(3.75, 5.5, 16.5, 15.75, 2.75), s: rect(8.75, 2.75, 6.5, 5.25, 1.25), f: c(12, 12.4, 1.9), d: 'M8.25 18.25A3.75 3 0 0 1 15.75 18.25' },
  star: { b: star(12, 12.9, 10.3, .5, 1.1, .8) }, video: { b: rect(2.75, 5.75, 11.5, 12.5, 3), s: poly([[17.25, 10, .5], [21.25, 7.25, 1], [21.25, 16.75, 1], [17.25, 14, .5]]) },
  'user-plus': { b: c(9, 7.5, 3.75), s: 'M2.75 20.25A6.25 5.25 0 0 1 15.25 20.25Z', o: 'M18.5 6.25V11.75M15.75 9H21.25' }, angry: { b: c(12, 12, 9.25), d: 'M7.5 8.75L10.5 10.5M16.5 8.75L13.5 10.5M8.5 16.5A4.25 4.25 0 0 1 15.5 16.5' },
  compass: { b: c(12, 12, 9.25), s: poly([[16.5, 7.5, .75], [13.9, 13.9, .75], [7.5, 16.5, .75], [10.1, 10.1, .75]]) }, footprints: { b: oval(7.25, 7.5, 3, 4.75) + oval(16.75, 11, 3, 4.75), s: oval(7.25, 17, 2.5, 1.9) + oval(16.75, 19.35, 2.5, 1.9) },
  balloon: { b: oval(12, 9.25, 6.5, 6.5) , o: 'M12 15.75C12 18 10 18.25 11.75 21.25', d: 'M9 9.25A3 3 0 0 1 12 6.25' },
  'ai-image': { b: rect(2.75, 3.75, 17.5, 17.5, 3), front: spark(18.5, 5.5, 3.5), d: 'M2.75 17.5L8 12L13 17L15.5 14.5L20.25 19' }, 'keyboard-nav': { b: rect(9.75, 4.5, 4.5, 6, 1.5) + rect(2.5, 13.5, 4.5, 6, 1.5) + rect(10 - .25, 13.5, 4.5, 6, 1.5) + rect(17, 13.5, 4.5, 6, 1.5) },
  pine: { b: pine, o: 'M12 18.5V21.25' }, 'christmas-tree': { b: poly([[12, 7.6, .8], [17, 13.25, .75], [14.6, 13.25, .5], [19.75, 18.5, .9], [4.25, 18.5, .9], [9.4, 13.25, .5], [7, 13.25, .75]]), g: star(12, 4.1, 2.2, .5, .25, .2), o: 'M12 18.5V21.25', f: c(12, 15.4, 1) },
  excavator: { b: rect(3.25, 7.25, 7.5, 6, 1.75), s: rect(2.75, 16.25, 10, 4.5, 2.25), o: 'M7.5 13.25V16.25M10.75 9.5L15.25 3.5L19 10.5' + poly([[19, 10.5, .5], [21.25, 13, .75], [18.25, 16, .75], [16.25, 13.25, .75]]) }, canoe: { b: 'M2.75 12.75C8.5 14.9 15.5 14.9 21.25 12.75C20.4 17 17.5 19.25 14.5 19.25H9.5C6.5 19.25 3.6 17 2.75 12.75Z', s: poly([[16.9, 2.75, .9], [20, 4.6, .9], [17.6, 8.6, .9], [14.5, 6.75, .9]]), o: 'M16 7.7L12.1 14.3' },
  kettle: { b: poly([[7.5, 9.75, 1.5], [16.5, 9.75, 1.5], [19, 20.5, 2.25], [5, 20.5, 2.25]]), o: 'M8.5 9.75V7.5A3.5 3.5 0 0 1 15.5 7.5V9.75M17.4 13.75L21.25 10.75', d: 'M9 16.5H15' },
  'gift-card': { b: rect(2.75, 7.75, 18.5, 13.5, 3), o: 'M12 7.75H9A2.35 2.35 0 1 1 11.15 4.5L12 7.75L12.85 4.5A2.35 2.35 0 1 1 15 7.75H12', d: 'M2.75 12.75H21.25M6.75 17H10.25' },
  trumpet: { b: 'M15.5 9.75L19.9 6.6A.85 .85 0 0 1 21.25 7.3V15.7A.85 .85 0 0 1 19.9 16.4L15.5 13.25Z', o: 'M2.75 11.5H15.5M2.75 9.75V13.25M6.5 11.5V15A2.5 2.5 0 0 0 9 17.5H11A2.5 2.5 0 0 0 13.5 15V11.5M7 11.5V7.25M10 11.5V7.25M13 11.5V7.25' },
  'watering-can': { b: poly([[8, 9.5, 1.25], [16.5, 9.5, 1.25], [17.25, 20.25, 2], [7.25, 20.25, 2]]), o: 'M7.6 15.5L4.5 8.75M2.75 9.5L6.25 7.75M9 9.5V8.25A3.25 3.25 0 0 1 15.5 8.25V9.5M16.75 11.75H18A3.25 3.25 0 0 1 18 18.25H17.1' },
  scarecrow: { b: poly([[8.75, 6.75], [9.75, 2.75, 1], [14.25, 2.75, 1], [15.25, 6.75]]), o: 'M6 6.75H18M8.75 6.75V8.25A3.25 3.25 0 0 0 15.25 8.25V6.75M12 11.5V21.25M3.75 14.75H20.25M3.75 14.75V18M20.25 14.75V18' },
  'notary-seal': { x: 1, b: rect(3.75, 2.75, 16.5, 14.5, 2.5), s: c(12, 17, 4.25), f: c(12, 17, 1.25), d: 'M8 7H16' },
  handcuffs: { o: c(6.75, 14.75, 4) + c(17.25, 14.75, 4) + 'M7.5 10.8L9.75 6.75H14.25L16.5 10.8' },
  binary: { o: 'M4 5.75A2.25 2.25 0 0 1 8.5 5.75V7.25A2.25 2.25 0 0 1 4 7.25ZM15 4.75L17.25 3.25V9.75M5 15.75L7.25 14.25V20.75M14 16.75A2.25 2.25 0 0 1 18.5 16.75V18.25A2.25 2.25 0 0 1 14 18.25Z' },
  bicycle: { o: c(6.25, 15.5, 3.5) + c(17.75, 15.5, 3.5) + 'M6.25 15.5L9 9.25H15.45M17.75 15.5L14.25 6H16.75M8 6.25H10.25M9 9.25L11.75 15.5' },
  'sim-card': { b: poly([[5, 2.75, 2.25], [14, 2.75, 1.25], [19, 7.75, 1.25], [19, 21.25, 2.25], [5, 21.25, 2.25]]), s: rect(8.5, 11, 7, 7, 1.5), d: 'M8.5 14.5H15.5' },
  'e-reader': { b: rect(4, 2.75, 16, 18.5, 3), d: 'M8.25 7.5H15.75M8.25 11.25H13.25M11 17.5H13' },
  'printer-3d': { b: rect(2.75, 2.75, 18.5, 18.5, 2.75), d: 'M12 2.75V6.75M8.75 17.25H15.25V12H8.75Z', as: { 0: 'open' } },
  firewall: { x: 1, b: rect(2.75, 3.75, 15, 16.5, 2), s: 'M16 8.25C16 8.25 21.25 11.75 21.25 16.25A4.75 4.75 0 0 1 11.75 16.25C11.75 14.25 12.9 12.9 13.9 12C14 12.9 14.4 13.5 15 13.75C15.6 12 15.25 10 16 8.25Z', d: 'M2.75 9.25H11.5M2.75 14.75H9M10.25 3.75V9.25M6.5 9.25V14.75' },
  'key-card': { b: rect(4.25, 2.75, 15.5, 18.5, 2.75), d: 'M10.25 6.5H13.75' + c(9.75, 13.75, 2) + 'M11.75 13.75H16V15.75' },
  'globe-stand': { b: c(11, 9.75, 5.75), o: `M${at(11, 9.75, 8.75, -52).join(' ')}A8.75 8.75 0 0 1 ${at(11, 9.75, 8.75, 122).join(' ')}M11 18.5V21.25M7.75 21.25H14.25`, d: oval(11, 9.75, 2.25, 5.75) },
  aperture: { b: c(12, 12, 9.25), d: Array.from({ length: 6 }, (_, i) => { const a = at(12, 12, 4, i * 60), b = at(12, 12, 9.25, i * 60 + 52); return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }).join('') },
  'set-square': { b: poly([[4, 3.25, 1.5], [21, 20.25, 1.5], [4, 20.25, 1.75]]), d: poly([[7.5, 11, .5], [13.25, 16.75, .5], [7.5, 16.75, .5]]) },
  'microphone-off': { b: rect(8.25, 2.75, 7.5, 12, 3.75), o: 'M4.75 11.5A7.25 7.25 0 0 0 19.25 11.5M12 18.75V21.25', over: 'M3.5 3.5L20.5 20.5' },
  'iris-scan': { b: c(12, 12, 4.75), f: c(12, 12, 1.5), o: 'M2.75 7V5.25A2.5 2.5 0 0 1 5.25 2.75H7M17 2.75H18.75A2.5 2.5 0 0 1 21.25 5.25V7M21.25 17V18.75A2.5 2.5 0 0 1 18.75 21.25H17M7 21.25H5.25A2.5 2.5 0 0 1 2.75 18.75V17' },
};
/** Small corrections to a skeleton that is otherwise right. */
export const PATCH: Record<string, Partial<Drawing>> = {
  podium: { d: undefined, f: undefined }, 'award-ribbon': { x: 1 }, medal: { x: 1 }, replication: { x: 1 }, 'package-return': { as: { 0: 'ring' } }, 'vending-machine': { f: undefined, d: 'M17.2 6.5v2.5M7 17.5h7M17.2 12v1.5', as: { 0: 'open' } }, sheep: { x: 1, f: undefined }, lungs: { o: 'M12 2.75V9.25L10 11M12 9.25L14 11' }, teapot: { o: 'M6.05 12.75L3 8.25M18 11.8h.9a2.4 2.4 0 0 1 0 4.8h-1.6M12 6V3.5' }, 'folder-open': { x: undefined },
  wheelchair: { b: undefined, o: c(10, 15.5, 5.5) + 'M9 8.5V13H14.5L17 19H20M9 10H13.5' }, rss: { b: undefined, s: undefined, g: c(5.5, 18.5, 1.9) },
};
/** The same drawings with a badge in the corner: only what has to move or go. */
export const AWAY: Record<string, Partial<Drawing>> = {
  database: { d: 'M4 5.75A8 3 0 0 0 20 5.75M4 11A8 3 0 0 0 20 11' }, garage: { b: house(5.75, 11.5, 13.25), o: 'M5.75 17.5H11.5' }, files: { d: 'M12.25 8H16.75' }, parking: { d: 'M7.25 14.75V6.25H10.5A2.5 2.5 0 0 1 10.5 11.25H7.25' },
  'sim-card': { d: 'M8.75 8.5H12.25' }, bicycle: {},
};
/** Blank objects and small symbols made anew. */
export const FRAME: Record<string, { shape?: Drawing; at?: [number, number, number] }> = {};
export const MARK: Record<string, { d?: string; f?: string; k?: number }> = {};
