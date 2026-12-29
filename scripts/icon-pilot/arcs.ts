import type { Region } from '../../packages/core/src/solid';
type V = [number, number]; const TOL = .006; /** Coordinates that miss a clean value by a hair are set on it. */ const n = (x: number) => { const c = Math.round(x * 20) / 20; return String(+(Math.abs(c - x) < .009 ? c : x).toFixed(3)); };
const circle = (a: V, b: V, c: V): { c: V; r: number } | null => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-7) return null; const s = (p: V) => p[0] ** 2 + p[1] ** 2, x = (s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, y = (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d; return { c: [x, y], r: Math.hypot(a[0] - x, a[1] - y) }; };
const cross = (a: V, b: V, c: V) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
interface Piece { to: number; arc?: { r: number; sweep: number; large: number; c: V } }
/** Writes an area as nothing but straight lines and circular arcs, with as few points as the shape allows. */
export function arcs(a: Region): string { return a.map((q) => one(q.map((v): V => [v.x / 10000, v.y / 10000]))).join(''); }
function one(p0: V[]): string {
  let p = p0.filter((v, i) => Math.hypot(v[0] - p0[(i + p0.length - 1) % p0.length][0], v[1] - p0[(i + p0.length - 1) % p0.length][1]) > .0008); const L = p.length;
  // Start where a long straight edge begins, or at the sharpest corner: never in the middle of a curve.
  const len = (i: number) => Math.hypot(p[(i + 1) % L][0] - p[i][0], p[(i + 1) % L][1] - p[i][1]); let at = 0; for (let i = 1; i < L; i++) if (len(i) > len(at)) at = i; p = [...p.slice(at), ...p.slice(0, at)]; const P = [...p, p[0]], N = P.length - 1;
  const straight = (i: number, j: number) => { const l = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); if (l < 1e-6) return false; for (let k = i + 1; k < j; k++) if (Math.abs(cross(P[i], P[j], P[k])) / l > TOL) return false; return true; };
  const round = (i: number, j: number): Piece['arc'] | null => { if (j - i < 3) return null; const m = (i + j) >> 1, c = circle(P[i], P[m], P[j]); if (!c || c.r > 30) return null; const dir = Math.sign(cross(P[i], P[m], P[j])); let turn = 0;
    for (let k = i; k < j; k++) { if (Math.abs(Math.hypot(P[k][0] - c.c[0], P[k][1] - c.c[1]) - c.r) > TOL) return null; const u = Math.atan2(P[k][1] - c.c[1], P[k][0] - c.c[0]), v = Math.atan2(P[k + 1][1] - c.c[1], P[k + 1][0] - c.c[0]); let t = v - u; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; if (t * dir < 0 || Math.abs(t) > .7) return null; const sag = c.r * (1 - Math.cos(t / 2)); if (sag > TOL * 1.5) return null; turn += t; }
    if (Math.abs(turn) > Math.PI * 1.9) return null; return { r: c.r, sweep: dir > 0 ? 1 : 0, large: Math.abs(turn) > Math.PI ? 1 : 0, c: c.c }; };
  const far = <T>(i: number, ok: (j: number) => T | null | false): [number, T | null] => { let best = i, val: T | null = null, miss = 0; for (let j = i + 1; j <= N && miss < 6; j++) { const v = ok(j); if (v) { best = j; val = v; miss = 0; } else miss++; } return [best, val]; };
  // Fewest pieces overall, not greedy: a short look ahead keeps joints at the true tangent points.
  const cost = new Array(N + 1).fill(1e9), back: { i: number; arc?: Piece['arc'] }[] = []; cost[0] = 0;
  for (let i = 0; i < N; i++) { if (cost[i] > 1e8) continue; const err = (j: number, arc?: Piece['arc']) => { let e = 0; for (let k = i + 1; k < j; k++) e += arc ? Math.abs(Math.hypot(P[k][0] - arc.c[0], P[k][1] - arc.c[1]) - arc.r) : Math.abs(cross(P[i], P[j], P[k])) / Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); return e / TOL * .02; };
    const put = (j: number, arc?: Piece['arc']) => { const c = cost[i] + (arc ? 1.1 : 1) + err(j, arc); if (c < cost[j]) { cost[j] = c; back[j] = { i, arc }; } };
    const [sl] = far(i, (j) => straight(i, j)); for (let j = i + 1; j <= sl; j++) if (straight(i, j)) put(j); const [al] = far(i, (j) => round(i, j)); for (let j = i + 3; j <= al; j++) { const r = round(i, j); if (r) put(j, r); } }
  const out: string[] = []; let j = N; const chain: { j: number; arc?: Piece['arc'] }[] = []; while (j > 0) { chain.unshift({ j, arc: back[j].arc }); j = back[j].i; }
  let c = P[0]; for (const s of chain) { const e = P[s.j]; if (s.arc) { const r = Math.abs(s.arc.r * 20 - Math.round(s.arc.r * 20)) < .06 ? Math.round(s.arc.r * 20) / 20 : s.arc.r; out.push(`A${n(r)} ${n(r)} 0 ${s.arc.large} ${s.arc.sweep} ${n(e[0])} ${n(e[1])}`); } else if (s !== chain[chain.length - 1]) out.push(Math.abs(e[1] - c[1]) < .001 ? `H${n(e[0])}` : Math.abs(e[0] - c[0]) < .001 ? `V${n(e[1])}` : `L${n(e[0])} ${n(e[1])}`); c = e; }
  return `M${n(P[0][0])} ${n(P[0][1])}${out.join('')}Z`;
}
