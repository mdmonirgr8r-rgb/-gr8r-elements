import { Clipper64, ClipType, FillRule, PathType, type Path64, type Paths64 } from 'clipper2-ts';
import { splitSubs, toCubics, type Pt } from './path';
/**
 * Real geometry for icon parts: offsets, unions and cuts on the drawing itself instead of masks laid over it.
 * Work happens on fine polygons (a ten-thousandth of a unit) and is turned back into lines and cubic curves, so what
 * reaches the file is one clean path that every design tool can edit.
 */
const U = 10000, FLAT = .0005, TRUE = .006;
/** A filled area. Outer rings run one way, holes the other. */
export type Region = Paths64;
const pt = (x: number, y: number) => ({ x: Math.round(x * U), y: Math.round(y * U) });
interface Line { pts: Path64; closed: boolean; dot: boolean }
/** Curves become as many short lines as they need to stay within a hair of the original. */
const lines = (d: string): Line[] => toCubics(d).map((s) => {
  const out = [pt(...s.start)]; let p = s.start;
  for (const [a, b, e] of s.curves) {
    const bend = Math.max(Math.hypot(p[0] - 2 * a[0] + b[0], p[1] - 2 * a[1] + b[1]), Math.hypot(a[0] - 2 * b[0] + e[0], a[1] - 2 * b[1] + e[1])), flat = a[0] === p[0] && a[1] === p[1] && b[0] === e[0] && b[1] === e[1], n = flat ? 1 : Math.max(2, Math.ceil(Math.sqrt(.75 * bend / FLAT)));
    for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, q = pt(u * u * u * p[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * p[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]), l = out[out.length - 1]; if (q.x !== l.x || q.y !== l.y) out.push(q); }
    p = e;
  }
  return { pts: out, closed: s.closed, dot: out.length < 2 };
});
const op = (kind: ClipType, a: Region, b: Region = [], rule = FillRule.NonZero): Region => { const c = new Clipper64(), out: Paths64 = []; c.addPaths(a, PathType.Subject); if (b.length) c.addPaths(b, PathType.Clip); c.execute(kind, rule, out); return out; };
export const join = (...a: Region[]): Region => op(ClipType.Union, a.flat());
const frames = new WeakMap<Region, number[]>();
const frame = (a: Region): number[] => { let e = frames.get(a); if (!e) { e = [1e12, 1e12, -1e12, -1e12]; for (const p of a) for (const v of p) { if (v.x < e[0]) e[0] = v.x; if (v.y < e[1]) e[1] = v.y; if (v.x > e[2]) e[2] = v.x; if (v.y > e[3]) e[3] = v.y; } frames.set(a, e); } return e; };
const meet = (a: Region, b: Region) => { if (!a.length || !b.length) return false; const p = frame(a), q = frame(b); return p[0] <= q[2] && q[0] <= p[2] && p[1] <= q[3] && q[1] <= p[3]; };
export const minus = (a: Region, b: Region): Region => (meet(a, b) ? op(ClipType.Difference, a, b) : a);
export const both = (a: Region, b: Region): Region => (meet(a, b) ? op(ClipType.Intersection, a, b) : []);
/** The shortest way from the edge of one area to the edge of another, or `most` when they are further apart. */
export const apart = (a: Region, b: Region, most: number): number => {
  const A = frame(a), B = frame(b), far = most * U; if (Math.max(A[0] - B[2], B[0] - A[2], A[1] - B[3], B[1] - A[3]) >= far) return most; let best = far * far;
  const scan = (from: Region, to: Region, e: number[]) => { for (const p of from) for (const v of p) {
    const gx = Math.max(e[0] - v.x, 0, v.x - e[2]), gy = Math.max(e[1] - v.y, 0, v.y - e[3]); if (gx * gx + gy * gy >= best) continue;
    for (const r of to) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const x = r[j].x, y = r[j].y, dx = r[i].x - x, dy = r[i].y - y, l = dx * dx + dy * dy, t = l ? Math.min(1, Math.max(0, ((v.x - x) * dx + (v.y - y) * dy) / l)) : 0, ex = v.x - x - t * dx, ey = v.y - y - t * dy, d = ex * ex + ey * ey; if (d < best) best = d; }
  } };
  scan(a, b, B); scan(b, a, A); return Math.sqrt(best) / U;
};
/** Every offset leaves two points where there was one. Points that lie on the line between their neighbours go again, so work stays proportional to the drawing. */
const thin = (a: Paths64, flat = FLAT): Paths64 => a.map((p) => {
  const n = p.length, tol = flat * U; if (n < 8) return p; const out = [p[0]]; let from = p[0], lo = -9, hi = 9, base = 0;
  for (let i = 1; i <= n; i++) {
    const v = p[i % n], dx = v.x - from.x, dy = v.y - from.y, far = Math.hypot(dx, dy); if (!far) continue;
    if (lo === -9) { base = Math.atan2(dy, dx); const w = far > tol ? Math.asin(tol / far) : 1.5; lo = -w; hi = w; continue; }
    let t = Math.atan2(dy, dx) - base; if (t > Math.PI) t -= 2 * Math.PI; else if (t < -Math.PI) t += 2 * Math.PI;
    if (t >= lo && t <= hi) { const w = far > tol ? Math.asin(tol / far) : 1.5; lo = Math.max(lo, t - w); hi = Math.min(hi, t + w); continue; }
    from = p[i - 1]; out.push(from); lo = -9; hi = 9; i--;
  }
  return out.length > 2 ? out : p;
});
/** Takes out points that say nothing: those within a hair of the line between their neighbours, the least telling first. */
const plain = (p: Path64, ring: boolean): Path64 => {
  const n = p.length, most = (.0006 * U) ** 2; if (n < 4) return p; const next = p.map((_, i) => (i + 1) % n), prev = p.map((_, i) => (i + n - 1) % n), gone = new Uint8Array(n);
  const off = (i: number) => { if (!ring && (!i || i === n - 1)) return Infinity; const a = p[prev[i]], b = p[next[i]], v = p[i], dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, c = (v.x - a.x) * dy - (v.y - a.y) * dx; return l ? c * c / l : 0; };
  const d = p.map((_, i) => off(i)); let left = n;
  for (let i = 0, still = 0; still < n && left > 3; i = (i + 1) % n) {
    if (gone[i] || d[i] > most) { still++; continue; } let k = i; while (d[next[k]] < d[k] && next[k] !== i) k = next[k];
    const a = prev[k], b = next[k]; gone[k] = 1; left--; next[a] = b; prev[b] = a; d[a] = off(a); d[b] = off(b); still = 0;
  }
  return p.filter((_, i) => !gone[i]);
};
export const recent = <T>(limit: number) => { const m = new Map<string, T>(); return (key: string, make: () => T): T => { let v = m.get(key); if (v === undefined) { v = make(); if (m.size >= limit) m.clear(); m.set(key, v); } return v; }; };
const areas = recent<Region>(400), inks = recent<Region>(400);
export const region = (d?: string): Region => (d ? areas(d, () => op(ClipType.Union, lines(d).map((l) => l.pts).filter((p) => p.length > 2), [], FillRule.EvenOdd)) : []);
/** One ring moved sideways. Gentle bends move as a single point; only a bend tighter than the distance folds back over itself, and the union below takes that fold away. */
const moved = (p: Path64, by: number, flat: number): Path64 => {
  const n = p.length, nx = new Float64Array(n), ny = new Float64Array(n), long = new Float64Array(n), out: Path64 = [], step = 2 * Math.acos(Math.max(.2, 1 - flat * U / Math.abs(by)));
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; nx[i] = dy / l; ny[i] = -dx / l; long[i] = l; }
  const put = (x: number, y: number) => { const v = { x: Math.round(x), y: Math.round(y) }, l = out[out.length - 1]; if (!l || l.x !== v.x || l.y !== v.y) out.push(v); };
  for (let i = 0; i < n; i++) {
    const h = i ? i - 1 : n - 1, v = p[i], sin = nx[h] * ny[i] - ny[h] * nx[i], cos = nx[h] * nx[i] + ny[h] * ny[i], turn = cos < -.99999 ? Math.PI * Math.sign(by) : Math.atan2(sin, cos), one = () => { const k = by / (1 + cos); put(v.x + (nx[h] + nx[i]) * k, v.y + (ny[h] + ny[i]) * k); };
    if (turn * by < 0) { if (cos > -.9 && Math.abs(by * Math.tan(turn / 2)) < Math.min(long[h], long[i]) * .5) one(); else { put(v.x + nx[h] * by, v.y + ny[h] * by); out.push({ x: v.x, y: v.y }); put(v.x + nx[i] * by, v.y + ny[i] * by); } continue; }
    const m = Math.ceil(Math.abs(turn) / step - .001); if (m <= 1 && Math.abs(turn) < 1) { one(); continue; }
    for (let k = 0; k <= m; k++) { const t = turn * k / m, c = Math.cos(t), s = Math.sin(t); put(v.x + (nx[h] * c - ny[h] * s) * by, v.y + (nx[h] * s + ny[h] * c) * by); }
  }
  return out;
};
export const grow = (a: Region, by: number, flat = FLAT): Region => (!a.length || !by ? a : thin(op(ClipType.Union, a.map((p) => moved(p, by * U, flat)), [], FillRule.Positive), flat));
/** The same area with far fewer points, for work that only measures. */
export const ROUGH = .003;
export const rough = (a: Region): Region => thin(a, ROUGH);
/** The area a round stroke covers. */
export const inked = (d: string | undefined, width: number): Region => {
  if (!d) return []; return inks(`${width}|${d}`, () => { const by = width / 2 * U, out: Region = [];
    for (const l of lines(d)) {
      const p = l.pts, n = p.length;
      if (l.dot) { const m = Math.ceil(Math.PI / Math.acos(1 - FLAT * U / by)); out.push(Array.from({ length: m }, (_, i) => ({ x: Math.round(p[0].x + by * Math.cos(2 * Math.PI * i / m)), y: Math.round(p[0].y + by * Math.sin(2 * Math.PI * i / m)) }))); continue; }
      // A closed line is painted on both sides; an open one is followed out and back again.
      const ring = l.closed && n > 2 ? (p[0].x === p[n - 1].x && p[0].y === p[n - 1].y ? p.slice(0, -1) : p) : null;
      if (ring) out.push(moved(ring, by, FLAT), moved([...ring].reverse(), by, FLAT)); else out.push(moved([...p, ...p.slice(1, -1).reverse()], by, FLAT));
    }
    return thin(op(ClipType.Union, out, [], FillRule.Positive));
  });
};
/** Rounds every outward corner and drops slivers thinner than twice the radius. */
export const soften = (a: Region, by: number, flat = FLAT): Region => grow(grow(a, -by, flat), by, flat);
/** Rounds every inward corner and closes gaps narrower than twice the radius. */
export const settle = (a: Region, by: number): Region => grow(grow(a, by), -by);
const areaOf = (p: Path64) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j].x * p[i].y - p[i].x * p[j].y; return s / 2 / U / U; };
export const size = (a: Region) => a.reduce((s, p) => s + areaOf(p), 0);
/** How much area lies in gaps and corners too narrow for a circle of this radius. */
export const cramped = (a: Region, by: number): number => { const r = rough(a); return size(grow(grow(r, by, ROUGH), -by, ROUGH)) - size(r); };
export const box = (x: number, y: number, w: number, h: number): Region => [[pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)]];
export const solidOnly = (a: Region): Region => a.filter((p) => areaOf(p) > 0);
const hit = (p: Path64, x: number, y: number) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i].y > y !== p[j].y > y && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) on = !on; return on; };
/** Separate pieces, each an outer ring followed by the holes inside it. */
export const pieces = (a: Region): Region[] => { const outer = a.filter((p) => areaOf(p) > 0).sort((x, y) => areaOf(x) - areaOf(y)), l = outer.map((p) => [p]); for (const h of a) if (areaOf(h) < 0) { const i = outer.findIndex((p) => hit(p, h[0].x, h[0].y)); if (i >= 0) l[i].push(h); } return l.reverse(); };
/** The tightest outward-curving shape around an area, so a contour drawn from it never dips in and out. */
export const hull = (a: Region): Region => { const p = a.flat().sort((u, v) => u.x - v.x || u.y - v.y), turn = (l: Path64, v: Path64[number]) => { while (l.length > 1) { const u = l[l.length - 2], w = l[l.length - 1]; if ((w.x - u.x) * (v.y - u.y) - (w.y - u.y) * (v.x - u.x) > 0) break; l.pop(); } l.push(v); return l; }; if (p.length < 3) return a; const lo = p.reduce(turn, [] as Path64), hi = p.reduceRight(turn, [] as Path64); return [[...lo.slice(0, -1), ...hi.slice(0, -1)]]; };
/** Everything to the right of, and below, an area. A status sits in that corner, so nothing of the base is left past it. The side that faces the base keeps the contour of the status. */
export const corner = (a: Region): Region => {
  const all: Region = [];
  for (const p of solidOnly(a)) {
    let top = p[0], left = p[0]; for (const v of p) { if (v.y < top.y || (v.y === top.y && v.x < top.x)) top = v; if (v.x < left.x || (v.x === left.x && v.y < left.y)) left = v; }
    const far = 34 * U; all.push(p, [top, { x: far, y: top.y }, { x: far, y: far }, { x: left.x, y: far }, left, { x: top.x, y: left.y }]);
  }
  return op(ClipType.Union, all, [], FillRule.NonZero);
};

/* Back to curves. */
const N = (v: number) => { const s = (v / U).toFixed(3).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s.replace(/^(-?)0\./, '$1.'); };
type V = [number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], len = (a: V) => Math.hypot(a[0], a[1]), unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const angle = (a: V, b: V) => Math.atan2(a[0] * b[1] - a[1] * b[0], dot(a, b));
const spin = (a: V, by: number): V => [a[0] * Math.cos(by) - a[1] * Math.sin(by), a[0] * Math.sin(by) + a[1] * Math.cos(by)];
/** Least squares cubic through a run of points with fixed end directions (Schneider). */
function fit(p: V[], t0: V, t1: V, out: V[][], deep = 0): void {
  const n = p.length - 1, first = p[0], last = p[n], span = len(sub(last, first));
  if (n === 1) { out.push([first, add(first, t0, span / 3), add(last, t1, span / 3), last]); return; }
  const u = new Float64Array(n + 1); for (let i = 1; i <= n; i++) u[i] = u[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const total = u[n]; for (let i = 1; i <= n; i++) u[i] /= total;
  let best: V[] = [], worst = 1e9, split = n >> 1; const tt = dot(t0, t1);
  for (let turn = 0; turn < 5; turn++) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 0; i <= n; i++) { const t = u[i], s = 1 - t, b1 = 3 * s * s * t, b2 = 3 * s * t * t, b0 = s * s * s + b1, b3 = b2 + t * t * t, kx = p[i][0] - first[0] * b0 - last[0] * b3, ky = p[i][1] - first[1] * b0 - last[1] * b3; c00 += b1 * b1; c01 += b1 * b2 * tt; c11 += b2 * b2; x0 += b1 * (t0[0] * kx + t0[1] * ky); x1 += b2 * (t1[0] * kx + t1[1] * ky); }
    const det = c00 * c11 - c01 * c01; let a0 = det ? (x0 * c11 - x1 * c01) / det : 0, a1 = det ? (c00 * x1 - c01 * x0) / det : 0; if (a0 < span * .01 || a1 < span * .01 || a0 > total * 2 || a1 > total * 2) a0 = a1 = span / 3;
    const c: V[] = [first, add(first, t0, a0), add(last, t1, a1), last], [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = c; let e = 0, where = n >> 1;
    for (let i = 1; i < n; i++) { const t = u[i], s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t, x = A * ax + B * bx + C * cx + D * dx - p[i][0], y = A * ay + B * by + C * cy + D * dy - p[i][1], d = Math.sqrt(x * x + y * y); if (d > e) { e = d; where = i; } }
    if (e < worst) { worst = e; best = c; split = where; } if (e < TRUE * U * .6) break;
    for (let i = 1; i < n; i++) {
      const t = u[i], s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t, qx = A * ax + B * bx + C * cx + D * dx - p[i][0], qy = A * ay + B * by + C * cy + D * dy - p[i][1];
      const vx = 3 * (s * s * (bx - ax) + 2 * s * t * (cx - bx) + t * t * (dx - cx)), vy = 3 * (s * s * (by - ay) + 2 * s * t * (cy - by) + t * t * (dy - cy)), wx = 6 * (s * (cx - 2 * bx + ax) + t * (dx - 2 * cx + bx)), wy = 6 * (s * (cy - 2 * by + ay) + t * (dy - 2 * cy + by)), m = vx * vx + vy * vy + qx * wx + qy * wy;
      if (m) u[i] = Math.min(1, Math.max(0, t - (qx * vx + qy * vy) / m));
    }
  }
  if (worst < TRUE * U || deep > 6 || n < 4) { out.push(best); return; }
  split = Math.min(n - 1, Math.max(1, split)); const m = tangent(p, split); fit(p.slice(0, split + 1), t0, [-m[0], -m[1]], out, deep + 1); fit(p.slice(split), m, t1, out, deep + 1);
}
/** A point a set distance along a run, so directions are read from the drawing and not from the noise between two close points. */
const along = (p: V[], i: number, step: 1 | -1, far: number): V => { let here = p[i], left = far; for (let k = i + step; k >= 0 && k < p.length; k += step) { const l = len(sub(p[k], here)); if (l >= left) return add(here, sub(p[k], here), left / l); left -= l; here = p[k]; } return here; };
const reach = (p: V[], i: number, step: 1 | -1) => { let l = 0; for (let k = i + step; k >= 0 && k < p.length && l < U; k += step) l += len(sub(p[k], p[k - step])); return l; };
const tangent = (p: V[], i: number): V => { const s = Math.min(.12 * U, reach(p, i, 1), reach(p, i, -1)); return unit(sub(along(p, i, 1, s), along(p, i, -1, s))); };
/** Direction at the start of a run, allowing for how much it is already bending. */
const lead = (p: V[]): V => { const s = Math.min(.12 * U, reach(p, 0, 1) / 2), a = sub(along(p, 0, 1, s), p[0]), b = sub(along(p, 0, 1, s * 2), p[0]); return unit(sub([a[0] * 4, a[1] * 4], b)); };
const BEND = .36, LONG = .9 * U;
function curve(path: Path64, closed: boolean): string {
  let p: V[] = path.map((v) => [v.x, v.y]);
  p = p.filter((v, i) => { const w = p[i ? i - 1 : p.length - 1]; return (!closed && !i) || len(sub(v, w)) > .0012 * U; }); const n = p.length; if (n < (closed ? 3 : 2)) return '';
  const next = (i: number) => p[(i + 1) % n], prev = (i: number) => p[(i + n - 1) % n], edges = closed ? n : n - 1;
  const long = Array.from({ length: edges }, (_, i) => len(sub(next(i), p[i])) > LONG);
  const turn = p.map((v, i) => (!closed && (!i || i === n - 1) ? 9 : Math.abs(angle(sub(v, prev(i)), sub(next(i), v)))));
  const sharp = turn.map((a) => a > BEND), stop = p.map((_, i) => sharp[i] || !!long[i] || !!long[(i + edges - 1) % edges]); if (!closed) { stop[0] = stop[n - 1] = true; stop.forEach((_, i) => { if (i && i < n - 1) stop[i] = sharp[i] || long[i] || long[i - 1]; }); }
  // A smooth run is cut wherever it has turned a quarter, which keeps circles round and handles where a designer expects them.
  // Where a curve points straight along an axis is where a designer would put a node.
  const axis = p.map((v, i) => { if (!closed && (!i || i === n - 1)) return false; const a = sub(v, prev(i)), b = sub(next(i), v); return a[0] * b[0] < 0 || a[1] * b[1] < 0 || (!a[0] && !!b[0]) || (!a[1] && !!b[1]); });
  const from = Math.max(0, stop.indexOf(true), stop.includes(true) ? 0 : axis.indexOf(true)), order = Array.from({ length: closed ? n + 1 : n }, (_, k) => (from + k) % n); if (!closed) order.splice(0, order.length, ...p.keys());
  const smooth = (i: number) => { const w = 40, l = Array.from({ length: Math.min(n, w * 2 + 1) }, (_, k) => p[(i + k - Math.min(w, n >> 1) + n * 2) % n]); return tangent(l, Math.min(w, n >> 1)); };
  let d = `M${N(p[order[0]][0])} ${N(p[order[0]][1])}`, here = p[order[0]];
  const line = (v: V) => { d += Math.abs(v[1] - here[1]) < .001 * U ? `H${N(v[0])}` : Math.abs(v[0] - here[0]) < .001 * U ? `V${N(v[1])}` : `L${N(v[0])} ${N(v[1])}`; here = v; };
  for (let i = 0; i < order.length - 1;) {
    let j = i + 1, bend = 0; while (j < order.length - 1 && !stop[order[j]]) { bend += turn[order[j]]; if ((axis[order[j]] && bend > .5) || bend > 2) break; j++; }
    const run = order.slice(i, j + 1).map((k) => p[k]);
    if (run.length === 2) { if (!(closed && j === order.length - 1 && !stop.every((s) => !s))) line(run[1]); else if (closed && j === order.length - 1) here = run[1]; i = j; continue; }
    const a = order[i], b = order[j], open = (k: number) => !closed && (k === 0 || k === n - 1);
    const dirA: V = sharp[a] || open(a) ? lead(run) : long[(a + edges - 1) % edges] ? unit(sub(p[a], prev(a))) : smooth(a), back = [...run].reverse(), end: V = sharp[b] || open(b) ? lead(back) : long[b % edges] ? unit(sub(p[b], next(b))) : (() => { const t = smooth(b); return [-t[0], -t[1]] as V; })();
    const cs: V[][] = []; fit(run, dirA, end, cs); for (const c of cs) { d += `C${N(c[1][0])} ${N(c[1][1])} ${N(c[2][0])} ${N(c[2][1])} ${N(c[3][0])} ${N(c[3][1])}`; here = c[3]; } i = j;
  }
  return closed ? d + 'Z' : d;
}
export const outlineOf = (a: Region): string => a.map((p) => curve(plain(p, true), true)).join('');

/** Cuts strokes where they enter an area. Untouched strokes come back exactly as they were drawn. */
export function trim(d: string | undefined, room: Region, least = 1.4): { from: number; d: string }[] {
  if (!d) return []; if (!room.length) return splitSubs(d).map((x, i) => ({ from: i, d: x }));
  return splitSubs(d).flatMap((x, from) => {
    const l = lines(x)[0]; if (!l) return []; if (l.dot) return room.some((p) => hit(p, l.pts[0].x, l.pts[0].y)) ? [] : [{ from, d: x }];
    const way = l.closed ? [...l.pts, l.pts[0]] : l.pts, clip = (kind: ClipType) => { const c = new Clipper64(), a: Paths64 = [], b: Paths64 = []; c.addPaths([way], PathType.Subject, true); c.addPaths(room, PathType.Clip); c.execute(kind, FillRule.NonZero, a, b); return b; };
    const long = (p: Path64) => p.reduce((s, v, i) => (i ? s + Math.hypot(v.x - p[i - 1].x, v.y - p[i - 1].y) : 0), 0) / U;
    if (clip(ClipType.Intersection).reduce((s, p) => s + long(p), 0) < .02) return [{ from, d: x }];
    const rest = clip(ClipType.Difference), same = (a: Path64[number], b: Path64[number]) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < .003 * U;
    // A ring that was cut has its own start in the middle of what is left, so those two ends belong together.
    if (l.closed) for (let i = 0; i < rest.length; i++) for (let j = 0; j < rest.length; j++) if (i !== j && rest[i] && rest[j]) { const a = rest[i], b = rest[j], e = way[0]; if (!same(e, a[0]) && !same(e, a[a.length - 1])) continue; if (!same(e, b[0]) && !same(e, b[b.length - 1])) continue; const A = same(e, a[0]) ? [...a].reverse() : a, B = same(e, b[0]) ? b : [...b].reverse(); rest[i] = [...A, ...B.slice(1)]; rest.splice(j, 1); j = -1; }
    return rest.map((p) => plain(p, false)).filter((p) => long(p) >= Math.min(least, long(way) * .6)).map((p) => ({ from, d: curve(p, false) })).filter((r) => r.d);
  });
}
/** Strokes used as a cut. One that stops on the outline runs straight out through it, so the shape parts cleanly and no thin cap stays behind. */
export function slots(d: string, edge: string, width: number, rim: number): Region {
  const H = width / 2 * U, wall = region(edge), body = grow(region(edge), rim), out: Region = [], within = (x: number, y: number) => body.reduce((n, w) => n + (hit(w, x, y) ? 1 : 0), 0) % 2 === 1;
  for (const [p, q] of ends(d)) {
    if (!close(wall, p, q)) continue; const to = unit([p.x - q.x, p.y - q.y]), at = (k: number, m: number) => ({ x: Math.round(p.x + to[0] * k * U - to[1] * m * H), y: Math.round(p.y + to[1] * k * U + to[0] * m * H) }), inside = (k: number, m: number) => { const v = at(k, m); return within(v.x, v.y); };
    // The outline around two fingers closes the notch between them. There the cut may run on for longer, as long as it meets no other part.
    const most = Array.from({ length: 24 }, (_, k) => at(.3 + k * .1, 0)).some((v) => on(wall, v.x, v.y)) ? 2.4 : 8; let by = 0; while (by < most && inside(by, 0)) by += .04;
    // Between two fingers both sides are still solid here, and the slot is already open. On a slanted edge one side needs a little more.
    if (!(inside(by, -.98) && inside(by, .98))) { let far = by; while (far < most + .6 && (inside(far, -.98) || inside(far, .98))) far += .04; if (far < most + .6) by = far; }
    out.push(...turned([at(-.05, -1), at(by + .05, -1), at(by + .05, 1), at(-.05, 1)]));
  }
  return join(inked(d, width), out);
}
const turned = (p: Path64): Region => [areaOf(p) < 0 ? [...p].reverse() : p];
const on = (a: Region, x: number, y: number) => a.reduce((n, w) => n + (hit(w, x, y) ? 1 : 0), 0) % 2 === 1;
/** An end that would leave a wall thinner than a stroke between itself and the outside. */
const close = (a: Region, p: Path64[number], q: Path64[number]) => { const to = unit([p.x - q.x, p.y - q.y]), s = (k: number) => on(a, p.x + to[0] * k * U, p.y + to[1] * k * U); return (s(-.05) || s(.05) || s(-.3)) && !s(.8); };
/** Open ends of a drawing, each with the point just before it. */
const ends = (d: string): [Path64[number], Path64[number]][] => lines(d).flatMap((l) => (l.closed || l.dot ? [] : [[l.pts[0], l.pts[1]], [l.pts[l.pts.length - 1], l.pts[l.pts.length - 2]]]));
/** Where the open strokes of a drawing begin and end. */
export const tips = (d: string): Region => ends(d).map(([p]) => [{ x: p.x - 200, y: p.y - 200 }, { x: p.x + 200, y: p.y - 200 }, { x: p.x + 200, y: p.y + 200 }, { x: p.x - 200, y: p.y + 200 }]);
/** Whether both ends of a stroke lie on an outline, so it divides the shape in two. */
export const divides = (d: string, edge: string): boolean => { const e = ends(d), wall = region(edge); return e.length === 2 && e.every(([p, q]) => close(wall, p, q)); };
