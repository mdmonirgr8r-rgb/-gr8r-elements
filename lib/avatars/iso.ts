import { dark, light } from './draw';
/* An isometric space at 30 degrees. x runs to the lower right, y to the lower left, z up. What is drawn later stands in front. */
const C = 0.866, f = (v: number) => +v.toFixed(1);
export function space(ox = 100, oy = 150, u = 10) {
  let k = 0;
  const at = (x: number, y: number, z: number): [number, number] => [f(ox + (x - y) * C * u), f(oy + (x + y) * 0.5 * u - z * u)], poly = (p: [number, number][], c: string) => `<path d="M${p.map((q) => q.join(' ')).join('L')}Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const line = (a: [number, number], b: [number, number], c: string, w = 1.4, o = 0.55) => `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string, top = light(c, 0.3)) => { const a = at(x, y + d, z), b = at(x + w, y + d, z), e = at(x + w, y, z), A = at(x, y + d, z + h), B = at(x + w, y + d, z + h), D = at(x + w, y, z + h), T = at(x, y, z + h); return poly([a, b, B, A], c) + poly([b, e, D, B], dark(c, 0.28)) + poly([A, B, D, T], top) + line(A, B, '#fff') + line(B, D, '#fff', 1.4, 0.35) + line(b, B, '#fff', 1.2, 0.22); };
  const tube = (x: number, y: number, z: number, r: number, h: number, c: string, r2 = r, top = light(c, 0.3)) => { const [X, Y] = at(x, y, z), [, Z] = at(x, y, z + h), a = r * 1.2247 * u, b = r * 0.7071 * u, a2 = r2 * 1.2247 * u, b2 = r2 * 0.7071 * u, i = `i${k++}`; return `<defs><linearGradient id="§${i}"><stop stop-color="${light(c, 0.16)}"/><stop offset=".38" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.36)}"/></linearGradient></defs><path d="M${f(X - a)} ${Y}A${f(a)} ${f(b)} 0 0 0 ${f(X + a)} ${Y}L${f(X + a2)} ${Z}A${f(a2)} ${f(b2)} 0 0 1 ${f(X - a2)} ${Z}Z" fill="url(#§${i})"/><ellipse cx="${X}" cy="${Z}" rx="${f(a2)}" ry="${f(b2)}" fill="${top}"/>`; };
  const ball = (x: number, y: number, z: number, r: number, c: string) => { const [X, Y] = at(x, y, z), i = `i${k++}`; return `<defs><radialGradient id="§${i}" cx=".34" cy=".24" r=".9"><stop stop-color="${light(c, 0.45)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.42)}"/></radialGradient></defs><circle cx="${X}" cy="${Y}" r="${f(r * u * 1.12)}" fill="url(#§${i})"/>`; };
  /** A slanted sheet on the left or the right wall. Inside, 0,0 is the middle and 1 is one pixel. */
  const plane = (side: 'L' | 'R', x: number, y: number, z: number) => { const [X, Y] = at(x, y, z); return `matrix(${C} ${side === 'L' ? 0.5 : -0.5} 0 1 ${X} ${Y})`; };
  const on = (side: 'L' | 'R', x: number, y: number, z: number, inner: string) => `<g transform="${plane(side, x, y, z)}">${inner}</g>`;
  /** A flat sheet, seen from above. */
  const roof = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) => { const a = at(x, y + d, z), b = at(x + w, y + d, z), e = at(x + w, y, z), r = at(x, y + d / 2, z + h), s = at(x + w, y + d / 2, z + h); return poly([a, b, s, r], light(c, 0.1)) + poly([b, e, s], dark(c, 0.3)) + line(r, s, '#fff'); };
  return { at, poly, line, box, tube, ball, plane, on, roof };
}
