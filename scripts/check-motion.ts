/**
 * Plays every icon in every style as single frames and compares them with the still picture.
 * The first frame has to be the still picture, and something has to move after it. Writes ICON_FRAME_VALIDATION.json. Run: npm run check:motion
 * ICONS='^book' plays only those icons and replaces only their results in the report.
 * Two moving parts that share an edge draw it twice, which makes its soft pixels up to a quarter darker. That is no jump, so the first frame may differ by that much.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { GLYPHS, motionOf, renderIcon, STYLES } from '../packages/core/src/index';
import { report, shard, shards, tidyUp } from './shard';
const RICH = /glass|layered|color|soft|3d/, RUNS = 60, N = 96;
const draw = (svg: string) => new Resvg(svg, { fitTo: { mode: 'width', value: N }, font: { loadSystemFonts: false }, background: '#fff' }).render().pixels;
/** Pixels that changed by more than `by` of 255. */
const apart = (a: Uint8Array, b: Uint8Array, by: number) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > by) n++; return n; };
interface Part { done: number; whole: Record<string, number>; bad: string[] }
const part = shard();
if (part) {
  const bad: string[] = [], whole: Record<string, number> = {}; let done = 0;
  const like = process.env.ICONS ? new RegExp(process.env.ICONS) : null; for (const [i, g] of GLYPHS.entries()) { if (like && !like.test(g.id)) continue; if (i % part[1] !== part[0]) continue; await tidyUp(); const mo = motionOf(g), wants = [...new Set(mo.tracks.map((t) => t.part))].filter((x) => x !== 'all'); for (const style of STYLES) {
    const o = { style, uid: 'u', color: RICH.test(style) ? undefined : '#111111' }, still = draw(renderIcon(g, o)), jump = apart(still, draw(renderIcon(g, { ...o, motion: mo, time: 0 })), 72); done++;
    if (jump > 24) bad.push(`${g.id}/${style}: ${jump} px differ between the still picture and the first frame`);
    let most = 0; for (const time of [.3, .5, .18, .66, .82]) { most = Math.max(most, apart(still, draw(renderIcon(g, { ...o, motion: mo, time })), 16)); if (most >= 24) break; } if (most < 24) bad.push(`${g.id}/${style}: only ${most} px move`);
    // A style that merges the moving pieces plays the movement with the whole icon instead.
    if (wants.length) { const svg = renderIcon(g, { ...o, motion: mo }); if (!wants.some((w) => svg.includes(`class="u-${w}"`))) whole[style] = (whole[style] ?? 0) + 1; }
  } }
  report({ done, whole, bad });
} else {
  const t = Date.now(), r = await shards<Part>(import.meta.url, RUNS, +(process.env.AT ?? 4), (n) => { if (n % 10 === 0) console.log(`${n} of ${RUNS} parts, ${Math.round((Date.now() - t) / 1000)} s`); });
  const bad = r.flatMap((x) => x.bad).sort(), done = r.reduce((s, x) => s + x.done, 0), whole: Record<string, number> = {}; for (const x of r) for (const [k, v] of Object.entries(x.whole)) whole[k] = (whole[k] ?? 0) + v;
  // A partial run after a repair replaces the results of its own icons in the report of the last full run.
  if (process.env.ICONS && existsSync('ICON_FRAME_VALIDATION.json')) { const old = JSON.parse(readFileSync('ICON_FRAME_VALIDATION.json', 'utf8')) as { icons: number; failed: number; problems: string[] }, like = new RegExp(process.env.ICONS); if (old.icons === GLYPHS.length) { old.problems = [...old.problems.filter((x) => !like.test(x.split('/')[0])), ...bad].sort(); old.failed = old.problems.length; writeFileSync('ICON_FRAME_VALIDATION.json', `${JSON.stringify(old, null, 1)}\n`); } }
  if (!process.env.ICONS) writeFileSync('ICON_FRAME_VALIDATION.json', `${JSON.stringify({ note: 'Every motion drawn as frames in every style and compared with the still picture.', icons: GLYPHS.length, styles: STYLES, played: done, movesAsOnePiece: whole, failed: bad.length, problems: bad }, null, 1)}\n`);
  console.log(`${done.toLocaleString('en')} motions played, ${bad.length} remarks. As one piece:`, whole); console.log(bad.slice(0, +(process.env.SHOW ?? 40)).join('\n'));
}
