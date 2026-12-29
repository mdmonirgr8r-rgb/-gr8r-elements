import type { Region } from '../solid';
type V = [number, number]; const TOL = .006; /** Coordinates that miss a clean value by a hair are set on it. */ const n = (x: number) => { const c = Math.round(x * 20) / 20; return String(+(Math.abs(c - x) < .009 ? c : x).toFixed(3)); };
interface Piece { to: number; arc?: { r: number; sweep: number; large: number; c: V; half?: true } }
/** The radius of half a circle between two points as they are written. A radius a hair too long would move the centre and make an egg of it, so it never is. */
const halfOf = (a: V, b: V) => String(Math.floor(Math.hypot(+n(b[0]) - +n(a[0]), +n(b[1]) - +n(a[1])) * 500 + 1e-6) / 1000);
/** Writes an area as nothing but straight lines and circular arcs, with as few points as the shape allows. */
export function arcs(a: Region): string { return a.map((q) => one(q.map((v): V => [v.x / 10000, v.y / 10000]))).join(''); }
const near = (x: number, by: number) => { const c = Math.round(x / by) * by; return Math.abs(c - x) < .004 ? +c.toFixed(4) : x; };
function one(p0: V[]): string {
  // A circle is written as a circle.
  if (p0.length > 20) { const xs = p0.map((v) => v[0]), ys = p0.map((v) => v[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = (Math.max(...xs) - Math.min(...xs)) / 2; if (p0.every((v) => Math.abs(Math.hypot(v[0] - x, v[1] - y) - r) < .004) && p0.every((v, i) => Math.hypot(v[0] - p0[(i + 1) % p0.length][0], v[1] - p0[(i + 1) % p0.length][1]) < r)) { const R = near(r, .05), X = near(x, .05), Y = near(y, .05), w = p0.reduce((t, v, i) => { const q = p0[(i + 1) % p0.length]; return t + v[0] * q[1] - q[0] * v[1]; }, 0) > 0 ? 1 : 0; const h = halfOf([X - R, Y], [X + R, Y]); return `M${n(X - R)} ${n(Y)}A${h} ${h} 0 1 ${w} ${n(X + R)} ${n(Y)}A${h} ${h} 0 1 ${w} ${n(X - R)} ${n(Y)}Z`; } }
  let p = p0.filter((v, i) => Math.hypot(v[0] - p0[(i + p0.length - 1) % p0.length][0], v[1] - p0[(i + p0.length - 1) % p0.length][1]) > .0008); const L = p.length;
  // Start where a long straight edge begins, or at the sharpest corner: never in the middle of a curve.
  const len = (i: number) => Math.hypot(p[(i + 1) % L][0] - p[i][0], p[(i + 1) % L][1] - p[i][1]); let at = 0; for (let i = 1; i < L; i++) if (len(i) > len(at)) at = i; p = [...p.slice(at), ...p.slice(0, at)]; const P = [...p, p[0]], N = P.length - 1;
  // The same tests on plain number arrays: this is the inner loop of the whole engine.
  const X = Float64Array.from(P, (v) => v[0]), Y = Float64Array.from(P, (v) => v[1]);
  /** How far the points between stray from the straight line, or -1 when it is not one. */
  const straight = (i: number, j: number) => { const dx = X[j] - X[i], dy = Y[j] - Y[i], l = Math.hypot(dx, dy); if (l < 1e-6) return -1; const most = TOL * l; let e = 0; for (let k = i + 1; k < j; k++) { const c = Math.abs(dx * (Y[k] - Y[i]) - dy * (X[k] - X[i])); if (c > most) return -1; e += c; } return e / l; };
  let stray = 0; const round = (i: number, j: number): Piece['arc'] | null => {
    if (j - i < 3) return null; const m = (i + j) >> 1, ax = X[i], ay = Y[i], bx = X[m], by = Y[m], ex = X[j], ey = Y[j], d = 2 * (ax * (by - ey) + bx * (ey - ay) + ex * (ay - by)); if (Math.abs(d) < 1e-7) return null;
    const sa = ax * ax + ay * ay, sb = bx * bx + by * by, sc = ex * ex + ey * ey, cx = (sa * (by - ey) + sb * (ey - ay) + sc * (ay - by)) / d, cy = (sa * (ex - bx) + sb * (ax - ex) + sc * (bx - ax)) / d, r = Math.hypot(ax - cx, ay - cy); if (r > 30) return null;
    const lo = r > TOL ? (r - TOL) ** 2 : 0, hi = (r + TOL) ** 2; for (let k = i; k < j; k++) { const u = X[k] - cx, v = Y[k] - cy, q = u * u + v * v; if (q < lo || q > hi) return null; }
    const dir = Math.sign((bx - ax) * (ey - ay) - (by - ay) * (ex - ax)); let turn = 0, u = X[i] - cx, v = Y[i] - cy, e = 0;
    for (let k = i; k < j; k++) { const x = X[k + 1] - cx, y = Y[k + 1] - cy, t = Math.atan2(u * y - v * x, u * x + v * y); if (t * dir < 0 || t > .7 || t < -.7 || (t * t * r > .06 && r * (1 - Math.cos(t / 2)) > TOL * 1.5)) return null; turn += t; u = x; v = y; if (k + 1 < j) e += Math.abs(Math.sqrt(x * x + y * y) - r); }
    stray = e; const t = Math.abs(turn), c: V = [cx, cy]; if (t > Math.PI * 1.9 || (t > Math.PI * .92 && t < Math.PI * 1.15 && Math.abs(t - Math.PI) > .02)) return null; if (Math.abs(t - Math.PI) <= .02) { const R = Math.hypot(ex - ax, ey - ay) / 2; stray = 0; for (let k = i + 1; k < j; k++) stray += Math.abs(Math.hypot(X[k] - cx, Y[k] - cy) - R); return { r: R, sweep: dir > 0 ? 1 : 0, large: 0, c, half: true }; } return { r, sweep: dir > 0 ? 1 : 0, large: t > Math.PI ? 1 : 0, c };
  };
  // Fewest pieces overall, not greedy: a short look ahead keeps joints at the true tangent points.
  const cost = new Array(N + 1).fill(1e9), back: { i: number; arc?: Piece['arc'] }[] = []; cost[0] = 0;
  for (let i = 0; i < N; i++) {
    // A piece that cannot beat what already reaches a point is not measured at all.
    if (cost[i] > 1e8) continue; const put = (j: number, e: number, arc?: Piece['arc']) => { const c = cost[i] + (arc ? 1.1 : 1) + e / TOL * .02; if (c < cost[j]) { cost[j] = c; back[j] = { i, arc }; } };
    for (let j = i + 1, miss = 0; j <= N && miss < 6; j++) { if (cost[i] + 1 >= cost[j]) continue; const e = straight(i, j); if (e >= 0) { put(j, e); miss = 0; } else miss++; }
    for (let j = i + 1, miss = 0; j <= N && miss < 6; j++) { if (cost[i] + 1.1 >= cost[j]) continue; const r = round(i, j); if (r) { put(j, stray, r); miss = 0; } else miss++; }
  }
  const out: string[] = []; let j = N; const chain: { j: number; arc?: Piece['arc'] }[] = []; while (j > 0) { chain.unshift({ j, arc: back[j].arc }); j = back[j].i; }
  let c = P[0]; for (const s of chain) { const e = P[s.j]; if (s.arc) { const r = s.arc.half ? halfOf(c, e) : n(Math.abs(s.arc.r * 20 - Math.round(s.arc.r * 20)) < .06 ? Math.round(s.arc.r * 20) / 20 : s.arc.r); out.push(`A${r} ${r} 0 ${s.arc.large} ${s.arc.sweep} ${n(e[0])} ${n(e[1])}`); } else if (s !== chain[chain.length - 1]) out.push(Math.abs(e[1] - c[1]) < .001 ? `H${n(e[0])}` : Math.abs(e[0] - c[0]) < .001 ? `V${n(e[1])}` : `L${n(e[0])} ${n(e[1])}`); c = e; }
  return `M${n(P[0][0])} ${n(P[0][1])}${out.join('')}Z`;
}
