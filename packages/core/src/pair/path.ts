/** Exact path work: lines stay lines, arcs stay arcs. Everything is absolute M L H V A C Z. */
export type V = [number, number];
export const n = (x: number) => { const s = String(+x.toFixed(3)); return s === '-0' ? '0' : s; };
const STEP: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/** Any path as absolute M L A C Z. */
export function abs(d: string): string {
  let c: V = [0, 0], s: V = [0, 0], h: V | null = null, was = ''; const out: string[] = [];
  for (const [, k0, a] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const K = k0.toUpperCase(), up = k0 === K, step = STEP[K]; if (K === 'Z') { out.push('Z'); c = s; was = K; continue; }
    const v: number[] = []; let t = a; while ((t = t.replace(/^[\s,]+/, ''))) { const i = v.length % 7, m = K === 'A' && (i === 3 || i === 4) ? t.match(/^[01]/) : t.match(/^-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/); if (!m) throw new Error(`bad path ${d}`); v.push(+m[0]); t = t.slice(m[0].length); }
    for (let i = 0; i < v.length || (!i && !v.length); i += step) {
      const q = v.slice(i, i + step), o = up ? [0, 0] : c, P = (j: number): V => [q[j] + o[0], q[j + 1] + o[1]], back = (): V => (h && /[CSQT]/.test(was) ? [2 * c[0] - h[0], 2 * c[1] - h[1]] : c); let e: V = c;
      const quad = (m: V, x: V) => { const a1: V = [c[0] + (m[0] - c[0]) * 2 / 3, c[1] + (m[1] - c[1]) * 2 / 3], a2: V = [x[0] + (m[0] - x[0]) * 2 / 3, x[1] + (m[1] - x[1]) * 2 / 3]; out.push(`C${[...a1, ...a2, ...x].map(n).join(' ')}`); h = m; };
      if (K === 'M') { e = P(0); if (i) out.push(`L${n(e[0])} ${n(e[1])}`); else { out.push(`M${n(e[0])} ${n(e[1])}`); s = e; } } else if (K === 'L') { e = P(0); out.push(`L${n(e[0])} ${n(e[1])}`); }
      else if (K === 'H') { e = [q[0] + o[0], c[1]]; out.push(`L${n(e[0])} ${n(e[1])}`); } else if (K === 'V') { e = [c[0], q[0] + o[1]]; out.push(`L${n(e[0])} ${n(e[1])}`); }
      else if (K === 'C') { e = P(4); h = P(2); out.push(`C${[...P(0), ...P(2), ...e].map(n).join(' ')}`); } else if (K === 'S') { e = P(2); const a1 = back(); h = P(0); out.push(`C${[...a1, ...h, ...e].map(n).join(' ')}`); }
      else if (K === 'Q') { e = P(2); quad(P(0), e); } else if (K === 'T') { e = P(0); quad(back(), e); } else if (K === 'A') { e = P(5); out.push(`A${n(Math.abs(q[0]))} ${n(Math.abs(q[1]))} ${n(q[2])} ${q[3]} ${q[4]} ${n(e[0])} ${n(e[1])}`); }
      was = K; c = e;
    }
  } return out.join('');
}
export const subs = (d?: string): string[] => (d ? abs(d).match(/M[^M]*/g) ?? [] : []);
/** Scales around 0,0 and moves. Uniform scale only, so arcs stay arcs. */
export const move = (d: string | undefined, x: number, y: number, k = 1): string | undefined => d && abs(d).replace(/([MLAC])([^MLACZ]*)/g, (_, c: string, a: string) => { const v = a.trim().split(/[\s,]+|(?<=\d)(?=-)/).map(Number); return c + v.map((w, i) => n(c === 'A' ? (i < 2 ? w * k : i < 5 ? w : w * k + (i === 5 ? x : y)) : w * k + (i % 2 ? y : x))).join(' '); });
export type Seg = { k: 'L' | 'A' | 'C'; at: (t: number) => V; cut: (a: number, b: number) => string; end: V; from: V; r?: number };
export interface Sub { closed: boolean; start: V; l: Seg[] }
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const split = (q: V[], t: number): [V[], V[]] => { const a = mix(q[0], q[1], t), b = mix(q[1], q[2], t), e = mix(q[2], q[3], t), f = mix(a, b, t), g = mix(b, e, t), h = mix(f, g, t); return [[q[0], a, f, h], [h, g, e, q[3]]]; };
const line = (a: V, b: V): Seg => { const at = (t: number): V => mix(a, b, t); return { k: 'L', at, from: a, end: b, cut: (_, t) => { const p = at(t); return `L${n(p[0])} ${n(p[1])}`; } }; };
export function segs(d: string): Sub[] {
  const out: Sub[] = []; let c: V = [0, 0], s: V = [0, 0], cur: Sub = { closed: false, start: c, l: [] };
  const push = (g: Seg) => { cur.l.push(g); c = g.end; };
  for (const m of abs(d).matchAll(/([MLACZ])([^MLACZ]*)/g)) {
    const v = m[2].trim() ? m[2].trim().split(/\s+/).map(Number) : [];
    if (m[1] === 'M') { c = s = [v[0], v[1]]; cur = { closed: false, start: c, l: [] }; out.push(cur); }
    if (m[1] === 'L') push(line(c, [v[0], v[1]]));
    if (m[1] === 'C') { const P: V[] = [c, [v[0], v[1]], [v[2], v[3]], [v[4], v[5]]]; push({ k: 'C', from: c, end: P[3], at: (t) => split(P, t)[0][3], cut: (a, b) => { const q = split(split(P, a)[1], (b - a) / (1 - a || 1))[0]; return `C${q.slice(1).map((p) => `${n(p[0])} ${n(p[1])}`).join(' ')}`; } }); }
    if (m[1] === 'A') { const [rx0, ry0, , large, sweep, x, y] = v, a = c, dx = (a[0] - x) / 2, dy = (a[1] - y) / 2; if (!rx0 || !ry0) { push(line(c, [x, y])); continue; } const k = Math.max(1, Math.sqrt((dx / rx0) ** 2 + (dy / ry0) ** 2)), rx = rx0 * k, ry = ry0 * k, f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx) / (rx * rx * dy * dy + ry * ry * dx * dx || 1e-9))), cx1 = (f * rx * dy) / ry, cy1 = (-f * ry * dx) / rx, cx = cx1 + (a[0] + x) / 2, cy = cy1 + (a[1] + y) / 2, t0 = Math.atan2((dy - cy1) / ry, (dx - cx1) / rx), t1 = Math.atan2((-dy - cy1) / ry, (-dx - cx1) / rx); let dt = t1 - t0; if (sweep && dt < 0) dt += Math.PI * 2; if (!sweep && dt > 0) dt -= Math.PI * 2; const at = (t: number): V => (t === 0 ? a : t === 1 ? [x, y] : [cx + rx * Math.cos(t0 + dt * t), cy + ry * Math.sin(t0 + dt * t)]); push({ k: 'A', r: rx, from: a, end: [x, y], at, cut: (p, q) => { const e = at(q); return `A${n(rx)} ${n(ry)} 0 ${Math.abs(dt) * (q - p) > Math.PI ? 1 : 0} ${sweep} ${n(e[0])} ${n(e[1])}`; } }); }
    if (m[1] === 'Z') { if (Math.hypot(c[0] - s[0], c[1] - s[1]) > 2e-3) push(line(c, s)); cur.closed = true; c = s; }
  } return out;
}
export const span = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const length = (s: Sub) => s.l.reduce((t, g) => { if (g.k === 'L') return t + span(g.from, g.end); let p = g.from; for (let i = 1; i <= 16; i++) { const q = g.at(i / 16); t += span(p, q); p = q; } return t; }, 0);
/** Straight pieces along an axis as H and V, nothing written twice. A dot is a stroke of no length. */
export const tidy = (d: string) => { let c: V = [0, 0], s: V = [0, 0]; const o = d.replace(/([MLACZ])([^MLACZ]*)/g, (_, k: string, a: string) => { if (k === 'Z') { c = s; return 'Z'; } const v = a.trim().split(/\s+/).map(Number), e: V = [v[v.length - 2], v[v.length - 1]], p = c; c = e; if (k === 'M') s = e; if (k !== 'L') return k + a.trim(); if (span(e, p) < .002) return ''; return Math.abs(e[1] - p[1]) < .0015 ? `H${n(e[0])}` : Math.abs(e[0] - p[0]) < .0015 ? `V${n(e[1])}` : `L${n(e[0])} ${n(e[1])}`; }); return o.replace(/M([-\d.]+) ([-\d.]+)Z?(?=M|$)/g, 'M$1 $2h.01'); };
export const write = (s: Sub) => `M${n(s.start[0])} ${n(s.start[1])}${s.l.map((g) => g.cut(0, 1)).join('')}${s.closed ? 'Z' : ''}`;
/** A true arc in every hard corner between two straight sides. Corners that are drawn round already are left alone. */
export function round(d: string | undefined, r: number, open = false, joint?: (p: V) => boolean): string | undefined {
  if (!d) return d; return segs(d).map((s) => {
    if ((!s.closed && !open) || s.l.length < 2) return write(s); const l = s.l, N = l.length, len = l.map((g) => span(g.from, g.end)), dir = (g: Seg, end: boolean): V => { const a = end ? g.at(.98) : g.from, b = end ? g.end : g.at(.02), k = span(a, b) || 1; return [(b[0] - a[0]) / k, (b[1] - a[1]) / k]; };
    const cut = l.map((g, i) => { const h = l[(i + 1) % N]; if ((!s.closed && i === N - 1) || g.k !== 'L' || h.k !== 'L') return null; const u = dir(g, true), v = dir(h, false), turn = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); if (Math.abs(turn) < .2 || Math.abs(turn) > 3 || joint?.(g.end)) return null; const tan = Math.tan(Math.abs(turn) / 2), t = Math.min(r * tan, len[i] * .42, len[(i + 1) % N] * .42); return { t, r: t / tan, sweep: turn > 0 ? 1 : 0, p: [g.end[0] - u[0] * t, g.end[1] - u[1] * t] as V, q: [g.end[0] + v[0] * t, g.end[1] + v[1] * t] as V }; });
    const first = s.closed ? cut[N - 1] : null, start = first ? first.q : s.start; let o = `M${n(start[0])} ${n(start[1])}`;
    l.forEach((g, i) => { const k = cut[i]; if (k) o += `L${n(k.p[0])} ${n(k.p[1])}A${n(k.r)} ${n(k.r)} 0 0 ${k.sweep} ${n(k.q[0])} ${n(k.q[1])}`; else o += g.cut(0, 1); }); return o + (s.closed ? 'Z' : '');
  }).join('');
}
/** Closed polygon with a true arc in every corner that has a radius. */
export function poly(pts: [number, number, number?][]): string {
  const L = pts.length, unit = ([x, y]: V): V => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  return pts.map(([x, y, r = 0], i) => { const a = pts[(i + L - 1) % L], b = pts[(i + 1) % L], u = unit([a[0] - x, a[1] - y]), v = unit([b[0] - x, b[1] - y]); if (!r) return `${i ? 'L' : 'M'}${n(x)} ${n(y)}`; const half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, t = r / Math.tan(half); return `${i ? 'L' : 'M'}${n(x + u[0] * t)} ${n(y + u[1] * t)}A${n(r)} ${n(r)} 0 0 ${u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0} ${n(x + v[0] * t)} ${n(y + v[1] * t)}`; }).join('') + 'Z';
}
