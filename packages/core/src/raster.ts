import { distance, flatten, inside, type Poly } from './path';
import type { Shape } from './types';
import { sprite } from './pair/sprites';
type PolySet = Partial<Record<'b' | 's' | 'd' | 'o' | 'f' | 'g' | 'k' | 'ho' | 'hg', Poly[]>>;
const cache = new WeakMap<Shape, PolySet>();
export function polys(shape: Shape): PolySet {
  let p = cache.get(shape);
  if (!p) { p = {}; for (const k of ['b', 's', 'd', 'o', 'f', 'g', 'k', 'ho', 'hg'] as const) if (shape[k]) p[k] = flatten(shape[k]!); cache.set(shape, p); }
  return p;
}
/** Walks a path cell by cell and returns one clean pixel line: square corners stay, stair steps are not doubled. */
function trace(polys: Poly[], u: number, wide: boolean, keep?: (c: [number, number]) => boolean): [number, number][] {
  const out: [number, number][] = [], /* Pulled in a hair towards the middle, so a curve's highest point does not leave one stray pixel. */ cell = (v: number) => { const w = (12 + (v - 12) * .985) / u; return wide ? Math.floor(w + .5) - 1 : Math.floor(w - .001); };
  for (const { pts } of polys) {
    const run: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / u * 12)); for (let k = i ? 1 : 0; k <= (i ? n : 0); k++) { const c: [number, number] = [cell(ax + (bx - ax) * k / n), cell(ay + (by - ay) * k / n)], l = run[run.length - 1]; if (!l || l[0] !== c[0] || l[1] !== c[1]) run.push(c); } }
    for (let i = 1; i < run.length - 1; i++) { const a = run[i - 1], c = run[i + 1]; const b = run[i], z = run[i - 2], y = run[i + 2]; if (Math.abs(a[0] - c[0]) !== 1 || Math.abs(a[1] - c[1]) !== 1) continue; if (z && y && z[0] + b[0] === 2 * a[0] && z[1] + b[1] === 2 * a[1] && y[0] + b[0] === 2 * c[0] && y[1] + b[1] === 2 * c[1]) continue; run.splice(i, 1); }
    // A line that ends on the edge of its body ends on the outline there, not one cell past it.
    if (keep && run.some(keep)) { while (!keep(run[0])) run.shift(); while (!keep(run[run.length - 1])) run.pop(); }
    out.push(...run);
  }
  return out;
}
/** Cell roles for the pixel style: 0 empty, 1 ink, 2 body, 3 secondary, 4 ink on secondary part. Outlines are one pixel, free strokes two, so both read at the same weight. */
/** `wide`: free strokes are two cells thick. A drawing with little room inside takes one. */
export function pixelGrid(shape: Shape, size: number, wide = true): Uint8Array {
  const p = polys(shape), out = new Uint8Array(size * size), u = 24 / size, Q = [.125, .375, .625, .875];
  // Sixteen samples to a cell, taken row by row: one look at the edges a row crosses settles every sample on it.
  const area = (q?: Poly[]) => {
    const m = new Uint8Array(size * size); if (!q) return m;
    for (let j = 0; j < size; j++) for (const b of Q) {
      const y = (j + b) * u, cross: number[] = []; for (const { pts } of q) for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[k]; if (yi > y !== yj > y) cross.push(((xj - xi) * (y - yi)) / (yj - yi) + xi); }
      if (!cross.length) continue; cross.sort((c, d) => c - d); let at = 0; for (let i = 0; i < size; i++) for (const a of Q) { const x = (i + a) * u; while (at < cross.length && cross[at] <= x) at++; if ((cross.length - at) % 2) m[j * size + i]++; }
    }
    return m;
  };
  const fill = (m: Uint8Array, v: number, on = (_: number) => true) => m.forEach((n, i) => { if (n >= 8 && on(i)) out[i] = v; });
  const k = area(p.k), open = (i: number) => k[i] < 8, put = (x: number, y: number, v: number, on: (i: number) => boolean) => { const i = y * size + x; if (x >= 0 && y >= 0 && x < size && y < size && on(i)) out[i] = v; };
  const line = (q: Poly[] | undefined, v: number, wide = false, on: (i: number) => boolean = open, keep?: (c: [number, number]) => boolean) => { if (q) for (const [x, y] of trace(q, u, wide, keep)) { put(x, y, v, on); if (wide) { put(x + 1, y, v, on); put(x, y + 1, v, on); put(x + 1, y + 1, v, on); } } };
  // An outline is the outermost ring of filled cells, which keeps circles round at any position.
  const ring = (m: Uint8Array, v: number, on: (i: number) => boolean) => m.forEach((n, i) => { if (n < 8 || !on(i)) return; const x = i % size, y = (i - x) / size, at = (a: number, b: number) => a >= 0 && b >= 0 && a < size && b < size && m[b * size + a] >= 8; if (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1)) out[i] = v; });
  // Pieces of one part that lie against each other, such as books in a stack, keep the line between them.
  const seams = (q: Poly[] | undefined, v: number, on: (i: number) => boolean) => { const own = (q ?? []).filter((x) => !q!.some((z) => z !== x && inside([z], ...x.pts[0]))); if (own.length < 2) return; const at = own.map((x) => area([x])); at.forEach((m, i) => { if (at.some((o, j) => j < i && m.some((n, c) => n >= 8 && ((c % size && o[c - 1] >= 8) || ((c + 1) % size && o[c + 1] >= 8) || o[c - size] >= 8 || o[c + size] >= 8)))) ring(m, v, on); }); };
  // A small opening in a solid, such as a pip of a die or a line on a receipt, often covers no cell by half and would close. It then gets the cells around its middle, unless that would cut through the edge.
  const hole = (x: Poly, q: Poly[]) => q.filter((z) => z !== x && inside([z], ...x.pts[0])).length % 2 === 1;
  const slots = (q: Poly[], v: number, under: Uint8Array) => { for (const x of q) { if (!hole(x, q)) continue; const xs = x.pts.map((t) => t[0] / u), ys = x.pts.map((t) => t[1] / u), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; if (w * h < .3) continue; const own = area([x]), at: number[] = []; if (own.some((n, i) => n >= 6 && out[i] !== v)) continue; const nx = Math.max(1, Math.round(w - .2)), ny = Math.max(1, Math.round(h - .2)), cx = Math.round(x0 + (w - nx) / 2), cy = Math.round(y0 + (h - ny) / 2); for (let j = cy; j < cy + ny; j++) for (let i = cx; i < cx + nx; i++) { const c = j * size + i; if (own[c] > 1 && out[c] === v && [c - 1, c + 1, c - size, c + size].every((k) => out[k] === v || at.includes(k))) at.push(c); } for (const c of at) out[c] = under[c]; } };
  // A round dot becomes an even block, wherever it falls between the cells. Everything else is filled by how much it covers.
  const solid = (q: Poly[] | undefined, v: number, on: (i: number) => boolean) => { if (!q) return; const rest: Poly[] = []; for (const x of q) { const xs = x.pts.map((t) => t[0]), ys = x.pts.map((t) => t[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; if (w > 3.6 || h > 3.6 || Math.abs(w - h) > .3 || hole(x, q) || q.some((z) => z !== x && inside([x], ...z.pts[0]))) { rest.push(x); continue; } const n = Math.max(size > 20 ? 2 : 1, Math.round(w / u)), cx = Math.round((x0 + w / 2) / u - n / 2), cy = Math.round((y0 + h / 2) / u - n / 2); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i && i < n - 1) || (j && j < n - 1)) put(cx + i, cy + j, v, on); } if (rest.length) { const under = out.slice(); fill(area(rest), v, on); slots(rest, v, under); } };
  const B = area(p.b), s = area(p.s), clear = shape.x ? (i: number) => open(i) && s[i] < 8 : open, any = () => true;
  fill(B, 2, open); ring(B, 1, clear); seams(p.b, 1, clear); fill(s, 3, open); ring(s, 4, open); seams(p.s, 4, open); line(p.d, 1, false, open, p.b || p.s ? ([x, y]) => x >= 0 && y >= 0 && x < size && y < size && (B[y * size + x] >= 8 || s[y * size + x] >= 8) : undefined); solid(p.f, 1, open);
  line(p.ho, 1, wide); solid(p.hg, 1, open);
  if (shape.m && size === 24) { const l = sprite(shape.m); for (const [x, y] of l) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (x + i < size && y + j < size) out[(y + j) * size + x + i] = 0; for (const [x, y] of l) out[y * size + x] = 5; return out; }
  // A status with solid marks, such as a padlock, is too small to trace. Count how much of each cell it covers instead.
  if (shape.k && p.g) { const h = u * .56; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const x = (i + .5) * u, y = (j + .5) * u; if ((p.o && distance(p.o, x, y) <= h) || inside(p.g, x, y)) out[j * size + i] = 1; } }
  else { line(p.o, 1, wide || !!shape.k, any); solid(p.g, 1, any); }
  return out;
}
/** How many separate parts a drawing on cells has, and how many spaces it encloses. */
export function spaces(cells: Uint8Array, size: number): [number, number] {
  const w = size + 2, seen = new Uint8Array(w * w), ink = (i: number) => { const x = (i % w) - 1, y = Math.floor(i / w) - 1; return x >= 0 && y >= 0 && x < size && y < size && cells[y * size + x] > 0; }, n: [number, number] = [0, -1];
  for (let i = 0; i < w * w; i++) if (!seen[i]) { const on = ink(i), todo = [i]; seen[i] = 1; n[on ? 0 : 1]++; for (let at = todo.pop(); at !== undefined; at = todo.pop()) for (const [a, b] of on ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (at % w) + a, y = Math.floor(at / w) + b, k = y * w + x; if (x >= 0 && y >= 0 && x < w && y < w && !seen[k] && ink(k) === on) { seen[k] = 1; todo.push(k); } } }
  return n;
}
export function gridPath(cells: Uint8Array, size: number, roles: number[]): string {
  const u = 24 / size, f = (v: number) => String(Math.round(v * 1000) / 1000);
  let d = '';
  for (let j = 0; j < size; j++) for (let i = 0; i < size; ) {
    if (!roles.includes(cells[j * size + i])) { i++; continue; }
    let n = i; while (n < size && roles.includes(cells[j * size + n])) n++;
    d += `M${f(i * u)} ${f(j * u)}h${f((n - i) * u)}v${f(u)}h${f(-(n - i) * u)}Z`; i = n;
  }
  return d;
}
export function halftone(shape: Shape, pitch: number, contrast: number): { b: string; s: string } {
  const p = polys(shape), out = { b: '', s: '' };
  const f = (v: number) => String(Math.round(v * 100) / 100);
  const row = pitch * 0.866;
  for (let j = 0, y = row / 2; y < 24; j++, y += row) for (let x = (j % 2 ? pitch : pitch / 2); x < 24; x += pitch) {
    if (p.k && inside(p.k, x, y)) continue;
    const s = p.s && inside(p.s, x, y), b = !s && p.b && inside(p.b, x, y);
    if (!s && !b) continue;
    const tone = Math.min(1, Math.max(0, (x + y) / 48 * (1 + contrast) - contrast / 2));
    const rad = pitch * (0.13 + 0.42 * tone);
    out[s ? 's' : 'b'] += `M${f(x - rad)} ${f(y)}a${f(rad)} ${f(rad)} 0 1 1 ${f(rad * 2)} 0a${f(rad)} ${f(rad)} 0 1 1 ${f(-rad * 2)} 0Z`;
  }
  return out;
}
const N = 20;
const prints = new WeakMap<Shape, Float32Array>();
/** Blurred ink fingerprint, used by draw-to-search. */
export function fingerprint(polysets: Poly[][]): Float32Array {
  const v = new Float32Array(N * N);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of polysets) for (const { pts } of q) for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const k = Math.max(x1 - x0, y1 - y0, 0.01) / 0.86, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let sum = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = cx + ((i + 0.5) / N - 0.5) * k, y = cy + ((j + 0.5) / N - 0.5) * k;
    let m = 1e9; for (const q of polysets) m = Math.min(m, distance(q, x, y));
    const t = m / k; v[j * N + i] = Math.exp(-t * t * 320); sum += v[j * N + i];
  }
  const mean = sum / v.length; let l = 0;
  for (let i = 0; i < v.length; i++) { v[i] -= mean; l += v[i] * v[i]; }
  l = Math.sqrt(l) || 1; for (let i = 0; i < v.length; i++) v[i] /= l;
  return v;
}
export function shapePrint(shape: Shape) {
  let f = prints.get(shape);
  if (!f) { const p = polys(shape); f = fingerprint([p.b, p.s, p.d, p.o, p.ho].filter(Boolean) as Poly[][]); prints.set(shape, f); }
  return f;
}
export const similarity = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
