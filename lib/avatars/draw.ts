/** Small helpers for the drawings. Everything is a string of SVG on a field of 200 by 200. */
const rgb = (h: string) => (h.length < 7 ? [1, 2, 3].map((i) => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
export const mix = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
export const light = (c: string, t = 0.25) => mix(c, '#ffffff', t);
/** Darker, and a little to blue, as in real shade. */
export const dark = (c: string, t = 0.25) => mix(c, '#1a1233', t);
export const P = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}"${e && ` ${e}`}/>`;
export const O = (x: number, y: number, r: number, f: string, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${e && ` ${e}`}/>`;
export const E = (x: number, y: number, rx: number, ry: number, f: string, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${e && ` ${e}`}/>`;
export const R = (x: number, y: number, w: number, h: number, r: number, f: string, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${e && ` ${e}`}/>`;
export const L = (d: string, c: string, w = 4, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e && ` ${e}`}/>`;
/** Moves a part. `spin`, `sway`, `bob`, `lamp` and `puls` belong to the rig. */
export const M = (how: 'spin' | 'sway' | 'bob' | 'lamp' | 'puls', x: string, o: { at?: [number, number]; p?: number; w?: number; d?: number } = {}) => `<g class="gv-${how}" style="${o.at ? `transform-origin:${o.at[0]}px ${o.at[1]}px;` : ''}${o.p ? `--p:${o.p}s;` : ''}${o.w !== undefined ? `--w:${o.w};` : ''}${o.d ? `--d:${o.d}s` : ''}">${x}</g>`;
let k = 0;
/** A soft, round solid: light from above left, shade below right, and a thin light on its edge. */
export function vol(d: string, c: string, o: { shine?: number; flat?: number } = {}): string {
  const i = `v${(k = (k + 1) % 1e6)}`, f = o.flat ?? 1;
  return `<defs><radialGradient id="§${i}" cx=".32" cy=".2" r=".98"><stop stop-color="${light(c, 0.42 * f)}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.42 * f)}"/></radialGradient><radialGradient id="§${i}e" cx=".46" cy=".4" r=".64"><stop offset=".78" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></radialGradient></defs>${P(d, `url(#§${i})`)}${P(d, `url(#§${i}e)`)}`;
}
export const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`;
export const pill = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
/** A dark pane for a face made of light. */
export function pane(x: number, y: number, w: number, h: number, r: number, c = '#14141f'): string { const i = `p${(k = (k + 1) % 1e6)}`; return `<defs><linearGradient id="§${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light(c, 0.2)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', 0.4)}"/></linearGradient></defs>${P(pill(x, y, w, h, r), `url(#§${i})`)}${L(`M${x + r * 0.7} ${y + 4.5}H${x + w * 0.42}`, '#fff', 2.4, 'opacity=".3"')}`; }
/** Round points on a closed line, for shapes with a formula. */
export function closed(at: (t: number) => readonly [number, number], n = 72): string { const p = Array.from({ length: n }, (_, i) => at((i / n) * Math.PI * 2)), f = (v: number) => +v.toFixed(1); return `${p.map((a, i) => { const b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return i ? `Q${f(a[0])} ${f(a[1])} ${f(m[0])} ${f(m[1])}` : `M${f(m[0])} ${f(m[1])}`; }).join('')}Q${f(p[0][0])} ${f(p[0][1])} ${f((p[0][0] + p[1][0]) / 2)} ${f((p[0][1] + p[1][1]) / 2)}Z`; }
