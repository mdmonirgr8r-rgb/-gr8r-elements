/**
 * Measures the ink of every icon the way an eye reads it: hairline gaps, slivers, loose crumbs and anything outside the canvas.
 * `npm run check:ink` prints the worst icons per style. `--style fill,line --kind glyph --top 40` narrows it.
 */
import { GLYPHS, renderIcon, type StyleId } from '../packages/core/src';
import { box, grow, inked, join, minus, pieces, region, settle, size, soften, type Region } from '../packages/core/src/solid';
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const styles = arg('style', 'fill,line,outline,fill-duo,duotone').split(',') as StyleId[], kind = arg('kind', 'glyph'), top = +arg('top', '40'), [part, of] = arg('shard', '0/1').split('/').map(Number), ids = arg('ids', '').split(',').filter(Boolean);
const num = (t: string, k: string, d = 0) => { const m = t.match(new RegExp(`\\s${k}="([^"]*)"`)); return m ? +m[1] : d; }, str = (t: string, k: string) => t.match(new RegExp(`\\s${k}="([^"]*)"`))?.[1];
/** Everything a flat style paints, as one area. Tints are left out: they sit under the drawing on purpose. */
export const inkOf = (svg: string, tint = false): Region => join(...[...svg.matchAll(/<path[^>]*>/g)].map((m) => m[0]).filter((t) => tint || !/opacity="0?\.[1-3]/.test(t)).flatMap((t) => { const d = str(t, 'd')!, fill = str(t, 'fill'), stroke = str(t, 'stroke'), l: Region[] = []; if (fill !== 'none') l.push(region(d)); if (stroke && stroke !== 'none') l.push(inked(d, num(t, 'stroke-width', 1), str(t, 'stroke-linecap') === 'butt' ? 'butt' : 'round')); return l; }));
export const measure = (ink: Region, solid: boolean) => {
  const gap = solid ? .42 : .3, thin = solid ? .4 : .3, gaps = pieces(minus(settle(ink, gap), grow(ink, .02))).filter((p) => size(p) > .22), slivers = solid ? pieces(minus(ink, grow(soften(ink, thin), .06))).filter((p) => size(p) > .2) : [], crumbs = pieces(ink).filter((p) => size(p) < 1.1), out = minus(ink, box(0, 0, 24, 24));
  return { gaps: gaps.reduce((s, p) => s + size(p), 0), slivers: slivers.reduce((s, p) => s + size(p), 0), crumbs: crumbs.length, out: size(out) };
};
if (process.argv[1]?.endsWith('check-ink.ts')) {
  const list = GLYPHS.filter((g, i) => (ids.length ? ids.includes(g.id) : kind === 'all' || g.kind === kind) && i % of === part);
  for (const style of styles) {
    const rows = list.map((g) => ({ id: g.id, ...measure(inkOf(renderIcon(g, { style, color: '#111111' })), style.startsWith('fill')) })), show = (k: 'gaps' | 'slivers' | 'crumbs' | 'out', least: number) => { const l = rows.filter((r) => r[k] > least).sort((a, b) => b[k] - a[k]); console.log(`${style} ${k}: ${l.length}${l.length ? `\n  ${l.slice(0, top).map((r) => `${r.id} ${+r[k].toFixed(2)}`).join(', ')}` : ''}`); };
    show('gaps', .22); show('slivers', .2); show('crumbs', 0); show('out', .01);
  }
}
