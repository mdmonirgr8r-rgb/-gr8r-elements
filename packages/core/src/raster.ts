import { distance, flatten, inside, type Poly } from './path';
import type { Shape } from './types';
type PolySet = Partial<Record<'b' | 's' | 'd' | 'o' | 'f' | 'g' | 'k', Poly[]>>;
const cache = new WeakMap<Shape, PolySet>();
export function polys(shape: Shape): PolySet {
  let p = cache.get(shape);
  if (!p) { p = {}; for (const k of ['b', 's', 'd', 'o', 'f', 'g', 'k'] as const) if (shape[k]) p[k] = flatten(shape[k]!); cache.set(shape, p); }
  return p;
}
/** Cell roles for the pixel style: 0 empty, 1 ink, 2 body, 3 secondary, 4 ink on secondary part. */
export function pixelGrid(shape: Shape, size: number): Uint8Array {
  const p = polys(shape), out = new Uint8Array(size * size), u = 24 / size, h = u * 0.56;
  const solid = shape.b ? 1 : 1.5;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i + 0.5) * u, y = (j + 0.5) * u;
    const near = (q?: Poly[], k = 1) => !!q && distance(q, x, y) <= h * k;
    const inn = (q?: Poly[]) => !!q && inside(q, x, y);
    let v = 0;
    if (near(p.o, solid) || inn(p.g) || near(p.g, 0.7)) v = 1;
    else if (!inn(p.k)) {
      const inS = inn(p.s);
      if (near(p.s)) v = 4;
      else if (near(p.d) || inn(p.f) || near(p.f, 0.5)) v = 1;
      else if (inS) v = 3;
      else if (near(p.b)) v = 1;
      else if (inn(p.b)) v = 2;
    }
    out[j * size + i] = v;
  }
  return out;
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
  if (!f) { const p = polys(shape); f = fingerprint([p.b, p.s, p.d, p.o].filter(Boolean) as Poly[][]); prints.set(shape, f); }
  return f;
}
export const similarity = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
