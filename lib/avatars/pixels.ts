import { dark, light, mix } from './draw';
/* A board of 32 by 32 squares. Forms are laid on it, then every color gets a light upper edge, a dark lower one, and all of it one dark outline. */
export const PX = 5.5; const N = 32, X0 = 12, Y0 = 11;
export class Board {
  private c: (string | null)[] = Array(N * N).fill(null);
  private put(x: number, y: number, c: string | null) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) this.c[y * N + x] = c; }
  /** A box. `m` mirrors it to the other side. */
  r(x: number, y: number, w: number, h: number, c: string | null, m = false) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { this.put(x + i, y + j, c); if (m) this.put(N - 1 - x - i, y + j, c); } return this; }
  /** An ellipse by its middle and its radii. */
  o(x: number, y: number, a: number, b: number, c: string | null, m = false) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (((i + 0.5 - x) / a) ** 2 + ((j + 0.5 - y) / b) ** 2 <= 1) { this.put(i, j, c); if (m) this.put(N - 1 - i, j, c); } return this; }
  /** A slope: rows from y on, from one width to another, around x. */
  t(x: number, y: number, h: number, a: number, b: number, c: string | null, lean = 0) { for (let j = 0; j < h; j++) { const w = Math.round((a + ((b - a) * j) / Math.max(1, h - 1)) / 2), s = x + lean * (1 - j / h); for (let i = -w; i < w; i++) this.put(s + i, y + j, c); } return this; }
  /** Single squares, as "x,y x,y". */
  d(list: string, c: string | null, m = false) { for (const p of list.split(' ')) { const [x, y] = p.split(',').map(Number); this.r(x, y, 1, 1, c, m); } return this; }
  svg(): string {
    const g = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= N ? null : this.c[y * N + x]), out = new Map<string, string[]>(), add = (c: string, x: number, y: number, w: number) => { let l = out.get(c); if (!l) out.set(c, (l = [])); l.push(`M${+(X0 + x * PX).toFixed(1)} ${+(Y0 + y * PX).toFixed(1)}h${+(w * PX + 0.15).toFixed(2)}v${PX + 0.15}h${-(w * PX + 0.15).toFixed(2)}z`); };
    const color = (x: number, y: number): string | null => { const c = g(x, y); if (c) { const up = g(x, y - 1), dn = g(x, y + 1), rt = g(x + 1, y), lf = g(x - 1, y); return up !== c && dn === c ? light(c, 0.3) : dn !== c && up === c ? dark(c, 0.26) : rt !== c && lf === c ? dark(c, 0.16) : c; } return g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1) ? '#1c1530' : null; };
    for (let y = -1; y <= N; y++) { let s = -1, now: string | null = null; for (let x = -1; x <= N + 1; x++) { const c = x > N ? null : color(x, y); if (c !== now) { if (now) add(now, s, y, x - s); now = c; s = x; } } }
    return `<g shape-rendering="crispEdges">${[...out].map(([c, l]) => `<path fill="${c}" d="${l.join('')}"/>`).join('')}</g>`;
  }
}
export const at = (x: number, y: number) => [X0 + x * PX, Y0 + y * PX] as const;
export { mix };
