/**
 * Every icon in every style at 24, 48 and 500 px, on white and on #141414.
 * 24 and 48 px: the drawing stays inside the canvas and stands out from both backgrounds. 500 px: no loose crumbs.
 * Writes ICON_SIZE_VALIDATION.json. Run: npm run check:sizes
 * After a small change: npm run check:sizes -- --style glass,fill --icons rocket. It looks at those again and keeps the rest of the report.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { GLYPHS, renderIcon, STYLES } from '../packages/core/src/index';
import { report, shard, shards, tidyUp } from './shard';
const RICH = /glass|layered|color|soft|3d/, BACK = { light: [255, 255, 255], dark: [20, 20, 20] } as const, RUNS = 96;
const lin = (v: number) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, TABLE = Float64Array.from({ length: 256 }, (_, i) => lin(i)), light = (r: number, g: number, b: number) => .2126 * TABLE[r] + .7152 * TABLE[g] + .0722 * TABLE[b];
const draw = (svg: string, size: number) => new Resvg(svg, { font: { loadSystemFonts: false }, fitTo: { mode: 'width', value: size } }).render().pixels;
/** How much of the drawing differs from the background, 0 to 1. Pixels come with the colour already multiplied by the alpha. */
const seen = (p: Uint8Array, back: readonly number[]) => { const base = light(back[0], back[1], back[2]) + .05; let all = 0, on = 0; for (let i = 0; i < p.length; i += 4) { const a = p[i + 3]; if (a < 128) continue; all++; const k = 1 - a / 255, l = light(Math.min(255, Math.round(p[i] + back[0] * k)), Math.min(255, Math.round(p[i + 1] + back[1] * k)), Math.min(255, Math.round(p[i + 2] + back[2] * k))) + .05; if (Math.max(l, base) / Math.min(l, base) >= 1.5) on++; } return all ? on / all : 1; };
const edge = (p: Uint8Array, n: number) => { for (let i = 0; i < n; i++) for (const j of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (p[j * 4 + 3] > 150) return true; return false; };
/** Separate pieces smaller than a third of a square unit. */
const crumbs = (p: Uint8Array, n: number) => { const least = .33 * (n / 24) ** 2, on = new Uint8Array(n * n), todo: number[] = []; let c = 0; for (let i = 0; i < on.length; i++) on[i] = p[i * 4 + 3] > 128 ? 1 : 0; for (let i = 0; i < on.length; i++) { if (!on[i]) continue; let size = 0; on[i] = 0; todo.push(i); while (todo.length) { const at = todo.pop()!, x = at % n; size++; if (x && on[at - 1]) { on[at - 1] = 0; todo.push(at - 1); } if (x < n - 1 && on[at + 1]) { on[at + 1] = 0; todo.push(at + 1); } if (at >= n && on[at - n]) { on[at - n] = 0; todo.push(at - n); } if (at < n * n - n && on[at + n]) { on[at + n] = 0; todo.push(at + n); } } if (size < least && size > 3) c++; } return c; };
const arg = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : ''; }, some = arg('style').split(',').filter(Boolean), like = arg('icons') ? new RegExp(arg('icons')) : null, wanted = (id: string, style: string) => (!some.length || some.includes(style)) && (!like || like.test(id)), PLAN = GLYPHS.filter((g) => STYLES.some((s) => wanted(g.id, s)));
const part = shard();
if (part) {
  const bad: string[] = []; let done = 0;
  for (const [i, g] of PLAN.entries()) { if (i % part[1] !== part[0]) continue; await tidyUp(); for (const style of STYLES) { if (!wanted(g.id, style)) continue;
    const rich = RICH.test(style), at = (color?: string) => renderIcon(g, { style, uid: 'u', color }), ink = at(rich ? undefined : '#111111'), pale = rich ? ink : at('#ffffff'); done++;
    for (const px of [24, 48]) { const a = draw(ink, px), b = rich ? a : draw(pale, px); if (edge(a, px)) bad.push(`${g.id}/${style}: runs into the edge at ${px} px`); const l = seen(a, BACK.light), d = seen(b, BACK.dark); if (l < .4) bad.push(`${g.id}/${style}: ${Math.round(l * 100)}% stands out on light at ${px} px`); if (d < .4) bad.push(`${g.id}/${style}: ${Math.round(d * 100)}% stands out on dark at ${px} px`); }
    /* A blur cannot make a crumb, and it costs most of the time at this size, so shadows are drawn hard here. */ const n = crumbs(draw(ink.replace(/ filter="[^"]*"/g, ''), 500), 500); if (n && style !== 'halftone') bad.push(`${g.id}/${style}: ${n} loose crumbs at 500 px`);
  } }
  report({ done, bad });
} else {
  const t = Date.now(), r = await shards<{ done: number; bad: string[] }>(import.meta.url, RUNS, +(process.env.AT ?? 4), (n) => { if (n % 8 === 0) console.log(`${n} of ${RUNS} parts, ${Math.round((Date.now() - t) / 1000)} s`); });
  const seenNow = r.flatMap((x) => x.bad), done = r.reduce((s, x) => s + x.done, 0), partly = done < GLYPHS.length * STYLES.length, kept = partly ? (JSON.parse(readFileSync('ICON_SIZE_VALIDATION.json', 'utf8')).problems as string[]).filter((x) => { const [id, style] = x.split(':')[0].split('/'); return !wanted(id, style); }) : [], bad = [...kept, ...seenNow].sort();
  writeFileSync('ICON_SIZE_VALIDATION.json', `${JSON.stringify({ note: 'Every icon in every style at 24, 48 and 500 px, on white and on #141414.', icons: GLYPHS.length, styles: STYLES, rendered: GLYPHS.length * STYLES.length, failed: new Set(bad.map((x) => x.split(':')[0])).size, problems: bad }, null, 1)}\n`);
  console.log(`${done.toLocaleString('en')} drawings at three sizes, ${bad.length} remarks`); console.log(bad.slice(0, +(process.env.SHOW ?? 30)).join('\n'));
}
