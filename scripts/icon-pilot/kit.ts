import { region, grow, inked, minus, both, box, join, settle, soften, pieces, size, type Region } from '../../packages/core/src/solid';
import { arcs } from './arcs';
export type V = [number, number];
const n = (x: number) => String(+x.toFixed(3));
/** Closed polygon with a true arc in every corner. */
export function poly(pts: [number, number, number?][]): string {
  const L = pts.length, out: string[] = [];
  pts.forEach(([x, y, r = 0], i) => {
    const a = pts[(i + L - 1) % L], b = pts[(i + 1) % L], u: V = unit([a[0] - x, a[1] - y]), v: V = unit([b[0] - x, b[1] - y]);
    if (!r) { out.push(`${i ? 'L' : 'M'}${n(x)} ${n(y)}`); return; }
    const half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, t = r / Math.tan(half), p: V = [x + u[0] * t, y + u[1] * t], q: V = [x + v[0] * t, y + v[1] * t], sweep = u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0;
    out.push(`${i ? 'L' : 'M'}${n(p[0])} ${n(p[1])}A${n(r)} ${n(r)} 0 0 ${sweep} ${n(q[0])} ${n(q[1])}`);
  }); return tidyHV(out.join('') + 'Z');
}
const unit = ([x, y]: V): V => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
type Seg = { k: 'L' | 'A' | 'C'; at: (t: number) => V; cut: (a: number, b: number) => string; end: V };
/** Absolute M L H V A C Z only. */
export function segs(d: string): { closed: boolean; start: V; l: Seg[] }[] {
  const subs: { closed: boolean; start: V; l: Seg[] }[] = []; let c: V = [0, 0], s: V = [0, 0], cur: { closed: boolean; start: V; l: Seg[] } | null = null;
  const line = (a: V, b: V): Seg => { const at = (t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return { k: 'L', at, end: b, cut: (_, t) => { const p = at(t); return `L${n(p[0])} ${n(p[1])}`; } }; };
  for (const m of d.matchAll(/([MLHVACZ])([^MLHVACZ]*)/g)) {
    const v = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number); const push = (g: Seg) => { cur!.l.push(g); c = g.end; };
    if (m[1] === 'M') { c = s = [v[0], v[1]]; cur = { closed: false, start: c, l: [] }; subs.push(cur); for (let i = 2; i < v.length; i += 2) push(line(c, [v[i], v[i + 1]])); }
    if (m[1] === 'L') for (let i = 0; i < v.length; i += 2) push(line(c, [v[i], v[i + 1]]));
    if (m[1] === 'H') push(line(c, [v[0], c[1]])); if (m[1] === 'V') push(line(c, [c[0], v[0]]));
    if (m[1] === 'C') for (let i = 0; i < v.length; i += 6) { const P: V[] = [c, [v[i], v[i + 1]], [v[i + 2], v[i + 3]], [v[i + 4], v[i + 5]]]; const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], split = (q: V[], t: number): [V[], V[]] => { const a = mix(q[0], q[1], t), b = mix(q[1], q[2], t), e = mix(q[2], q[3], t), f = mix(a, b, t), g = mix(b, e, t), h = mix(f, g, t); return [[q[0], a, f, h], [h, g, e, q[3]]]; }; push({ k: 'C', end: P[3], at: (t) => split(P, t)[0][3], cut: (a, b) => { const r = split(P, a)[1], q = split(r, (b - a) / (1 - a || 1))[0]; return `C${q.slice(1).map((p) => `${n(p[0])} ${n(p[1])}`).join(' ')}`; } }); }
    if (m[1] === 'A') for (let i = 0; i < v.length; i += 7) { const [rx0, ry0, , large, sweep, x, y] = v.slice(i, i + 7), a = c, dx = (a[0] - x) / 2, dy = (a[1] - y) / 2, k = Math.max(1, Math.sqrt((dx / rx0) ** 2 + (dy / ry0) ** 2)), rx = rx0 * k, ry = ry0 * k, f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx) / (rx * rx * dy * dy + ry * ry * dx * dx))), cx1 = (f * rx * dy) / ry, cy1 = (-f * ry * dx) / rx, cx = cx1 + (a[0] + x) / 2, cy = cy1 + (a[1] + y) / 2, t0 = Math.atan2((dy - cy1) / ry, (dx - cx1) / rx), t1 = Math.atan2((-dy - cy1) / ry, (-dx - cx1) / rx); let dt = t1 - t0; if (sweep && dt < 0) dt += Math.PI * 2; if (!sweep && dt > 0) dt -= Math.PI * 2; const at = (t: number): V => [cx + rx * Math.cos(t0 + dt * t), cy + ry * Math.sin(t0 + dt * t)]; push({ k: 'A', end: [x, y], at, cut: (p, q) => { const e = at(q); return `A${n(rx)} ${n(ry)} 0 ${Math.abs(dt) * (q - p) > Math.PI ? 1 : 0} ${sweep} ${n(e[0])} ${n(e[1])}`; } }); }
    if (m[1] === 'Z') { if (Math.hypot(c[0] - s[0], c[1] - s[1]) > 1e-3) push(line(c, s)); cur!.closed = true; c = s; }
  } return subs;
}
const inside = (a: Region, [x, y]: V) => { let w = false; const X = x * 10000, Y = y * 10000; for (const p of a) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > Y) !== (p[j].y > Y) && X < ((p[j].x - p[i].x) * (Y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) w = !w; return w; };
const tidyHV = (d: string) => { let c: V = [0, 0]; return d.replace(/([MLA])([^MLAZ]*)/g, (_, k, a) => { const v = (a.match(/-?\d*\.?\d+/g) ?? []).map(Number), e: V = [v[v.length - 2], v[v.length - 1]], o = c; c = e; if (k !== 'L') return k + a; if (Math.hypot(e[0] - o[0], e[1] - o[1]) < .002) return ''; return Math.abs(e[1] - o[1]) < .0015 ? `H${n(e[0])}` : Math.abs(e[0] - o[0]) < .0015 ? `V${n(e[1])}` : `L${n(e[0])} ${n(e[1])}`; }); };
/** Exact pieces of a path that stay outside an area: lines stay lines, arcs stay arcs. */
export function keep(d: string, away: Region, least = 1): string {
  if (!away.length) return d; const out: string[] = [];
  for (const s of segs(d)) {
    const runs: { a: V; b: V; d: string; len: number }[] = []; let open: { a: V; b: V; d: string; len: number } | null = null, touched = false;
    for (const g of s.l) {
      const N = 240, ok = (t: number) => !inside(away, g.at(t)); let t0 = 0, on = ok(0);
      const edge = (a: number, b: number) => { const first = ok(a); for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ok(m) === first) a = m; else b = m; } return (a + b) / 2; };
      const take = (a: number, b: number) => { if (b - a < 1e-6) return; const p = g.at(a), q = g.at(b); let len = 0; for (let i = 0; i < 24; i++) { const u = g.at(a + ((b - a) * i) / 24), v = g.at(a + ((b - a) * (i + 1)) / 24); len += Math.hypot(u[0] - v[0], u[1] - v[1]); } if (!open) runs.push(open = { a: p, b: q, d: '', len: 0 }); open.d += g.cut(a, b); open.b = q; open.len += len; };
      if (!on) { open = null; touched = true; }
      for (let i = 1; i <= N; i++) { const t = i / N, o = ok(t); if (o !== on) { const e = edge((i - 1) / N, t); if (on) { take(t0, e); open = null; touched = true; } else t0 = e; on = o; } }
      if (on) take(t0, 1);
    }
    if (!touched) { out.push(raw(s)); continue; }
    if (s.closed && runs.length > 1) { const f = runs[0], l = runs[runs.length - 1]; if (Math.hypot(f.a[0] - l.b[0], f.a[1] - l.b[1]) < 1e-3) { l.d += f.d; l.b = f.b; l.len += f.len; runs.shift(); } }
    for (const r of runs) if (r.len >= least) out.push(tidyHV(`M${n(r.a[0])} ${n(r.a[1])}${r.d}`)); else console.log('  dropped a stub of', r.len.toFixed(2), 'at', r.a.map(n).join(' '));
  } return out.join('');
}
const raw = (s: { closed: boolean; start: V; l: Seg[] }) => tidyHV(`M${n(s.start[0])} ${n(s.start[1])}${s.l.map((g) => g.cut(0, 1)).join('')}`) + (s.closed ? 'Z' : '');

export interface Badge { stroke?: string; solid?: string }
const star = () => poly(Array.from({ length: 10 }, (_, i): [number, number, number] => { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 4.4 * .52 : 4.4; return [17.75 + r * Math.cos(a), 17.75 + r * Math.sin(a), i % 2 ? .4 : .55]; }));
export const BADGES: Record<string, Badge> = {
  plus: { stroke: 'M17.75 14.25V21.25M14.25 17.75H21.25' }, check: { stroke: 'M13.25 18.25L15.75 20.75L21.25 14.75' }, down: { stroke: 'M18.5 13.75V21.25M15.75 18.5L18.5 21.25L21.25 18.5' },
  star: { solid: star() }, play: { solid: poly([[14.25, 13.25, 1], [22.25, 17.75, 1], [14.25, 22.25, 1]]) },
  lock: { solid: poly([[14.25, 16.5, 1.25], [21.25, 16.5, 1.25], [21.25, 22, 1.25], [14.25, 22, 1.25]]), stroke: 'M15.75 17.25V15.25A2 2 0 0 1 19.75 15.25V17.25' },
};
/** One drawing, two styles. */
export interface Drawing {
  /** Closed contours, back to front. Separate entries are separate layers of the object. */ shell: string[];
  /** Strokes that belong to the silhouette: a post, a flag, a bar across an opening. */ bars?: string;
  /** Lines inside the body. Strokes in the outline, cuts in the fill. */ lines?: string;
  /** Marks that may never be shortened, such as letters. */ whole?: string;
  /** Outline strokes when they are not simply the shells, for parts that pass behind. */ stroke?: string;
}
export const SW = 1.5, GAP = 1.5, WALL = 1.25;
const solidBadge = (b?: Badge): Region => (b ? join(region(b.solid), inked(b.stroke, SW)) : []);
const fillHoles = (a: Region): Region => pieces(a).map((p) => [p[0]]).flat();
/** The clear space: the badge's own shape, 1.5 wider on every side. Under a solid badge it runs straight down to the edge, so no beak is left there. */
const gapOf = (b: Badge, mark: Region): Region => {
  const g = grow(b.solid && b.stroke ? fillHoles(mark) : mark, GAP), e = (r: Region, k: 'x' | 'y', m: 'min' | 'max') => Math[m](...r.flatMap((p) => p.map((v) => v[k] / 10000)));
  const y0 = b.solid ? 20.4 : 21.25, x0 = b.solid ? 21.15 : 21.25, low = both(g, box(0, y0, 30, .02)), right = both(g, box(x0, 0, .02, 30));
  return settle(join(g, low.length ? box(e(low, 'x', 'min'), y0, e(low, 'x', 'max') - e(low, 'x', 'min'), 8) : [], right.length ? box(x0, e(right, 'y', 'min'), 8, e(right, 'y', 'max') - e(right, 'y', 'min')) : [], b.solid && low.length ? box(e(low, 'x', 'max') - 1, y0, 8, 8) : []), b.solid && b.stroke ? 2 : .4);
};
export function build(q: Drawing, badge?: Badge) {
  const mark = solidBadge(badge), room = badge ? gapOf(badge, mark) : [], away = badge ? grow(room, SW / 2) : [];
  const strokes = (d?: string) => (d ? keep(d, away) : ''), line = [strokes(q.stroke ?? q.shell.join('')), strokes(q.bars)].filter(Boolean).join(''); 
  // The solid: every layer with its stroke, a clear gap where one lies in front of another.
  const layers = q.shell.map((d) => grow(region(d), SW / 2)); let body: Region = [];
  layers.forEach((l, i) => { const front = layers.slice(i + 1); body = body.concat(clean(minus(minus(i === layers.length - 1 && q.bars ? join(l, inked(q.bars, SW)) : l, front.length ? grow(join(...front), GAP) : []), room))); });
  const inset = grow(body, -(WALL + SW / 2)), all = grow([[{ x: -5e4, y: -5e4 }, { x: 29e4, y: -5e4 }, { x: 29e4, y: 29e4 }, { x: -5e4, y: 29e4 }] as any], 0), lines = q.lines ? keep(q.lines, minus(all, inset), .6) : '';
  const cut = lines ? minus(body, inked(lines, SW)) : body;
  const inner = q.lines ? (badge ? keep(q.lines, grow(room, WALL + SW / 2)) : q.lines) : '';
  if (q.whole && lines && badge && keep(q.whole, minus(all, inset)) !== q.whole) console.log('  !! a letter or mark is cut');
  return { fill: arcs(cut), mark: badge ? { solid: badge.solid, stroke: badge.stroke, path: arcs(mark) } : undefined, line: line + inner, cuts: lines, cutRegion: cut, body, mark0: mark, n: pieces(cut).length };
}
/** Rounds the corners a cut leaves and takes away tails thinner than a stroke. */
function clean(a: Region): Region {
  const s = soften(a, .45), thin = pieces(minus(s, soften(s, SW / 2 - .01))).filter((p) => size(p) > .3); const r = thin.length ? soften(minus(s, grow(join(...thin), .01)), .3) : s;
  if (thin.length) console.log('  tail removed', thin.map((p) => size(p).toFixed(2)).join(' ')); const l = pieces(r), top = Math.max(...l.map(size)); return l.filter((p) => { const ok = size(p) > 3 || size(p) > top * .5; if (!ok) console.log('  crumb removed', size(p).toFixed(2)); return ok; }).flat();
}
export const svg = (inner: string, size = 24, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"${extra}>${inner}</svg>`;
export const fillSvg = (r: ReturnType<typeof build>, size?: number) => svg(`<path fill="currentColor" fill-rule="evenodd" d="${r.fill}"/>${r.mark ? `<path fill="currentColor" fill-rule="evenodd" d="${r.mark.path}"/>` : ''}`, size);
export const lineSvg = (r: ReturnType<typeof build>, size?: number) => svg(`<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="${r.line}${r.mark?.stroke ?? ''}"/>${r.mark?.solid ? `<path fill="currentColor" d="${r.mark.solid}"/>` : ''}`, size);
