/**
 * The decoration gate. Every icon in every style is rendered and compared with its own drawing.
 * Artwork that sits away from the drawing (loose circles, halos, blobs) or that loses part of it fails.
 * Shadow and depth may fall up to 2.6 units from the drawing. The file itself is checked too: valid, not empty, no mask.
 * A full run writes ICON_STYLE_VALIDATION.json, which PROGRESS.md is made from. Run: npm run check:shapes
 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { GLYPHS, renderIcon, STYLES, validateSvg, type StyleId } from '../packages/core/src/index';
const N = 32, R = Math.round(2.6 * N / 24), W = 4, only = process.argv[2]?.split(',') as StyleId[] | undefined, styles = only ?? [...STYLES];
const alpha = (svg: string) => { const p = new Resvg(svg, { font: { loadSystemFonts: false }, fitTo: { mode: 'width', value: N } }).render().pixels, a = new Uint8Array(N * N); for (let i = 0; i < a.length; i++) a[i] = p[i * 4 + 3]; return a; };
const near = (m: Uint8Array, r: number) => { const h = new Uint8Array(N * N), o = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x]) for (let k = Math.max(0, x - r); k <= Math.min(N - 1, x + r); k++) h[y * N + k] = 1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (h[y * N + x]) for (let k = Math.max(0, y - r); k <= Math.min(N - 1, y + r); k++) o[k * N + x] = 1; return o; };
function run(k: number) {
  const bad: string[] = []; let done = 0;
  for (let i = k; i < GLYPHS.length; i += W) {
    const g = GLYPHS[i], q = g.shape, solid = [q.b, q.s, q.f, q.hg].filter(Boolean).map((d) => `<path d="${d}" fill="#000" fill-rule="evenodd"/>`).join(''), lines = [q.b, q.s, q.d, q.ho].filter(Boolean).map((d) => `<path d="${d}" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const draw = (fill: string, whole = false) => alpha(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d="M0 0H24V24H0Z" fill="#fff"/>${q.k && !whole ? `<path d="${q.k}" fill="#000" fill-rule="evenodd"/>` : ''}</mask><g mask="url(#k)">${fill}${lines}</g>${q.o ? `<path d="${q.o}" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${q.g ? `<path d="${q.g}" fill="#000"/>` : ''}</svg>`).map((v) => (v > 127 ? 1 : 0)), full = draw(solid), open = q.f ? draw(`<path d="${q.f}" fill="#000"/>`) : draw(''), /* A status follows its own contour, so the drawing behind may come closer to it than the box it sits in. */ zone = near(q.k ? draw(solid, true) : full, R), least = g.base ? .72 : .85; /* Next to a status a detail that would be cut in half is left out whole. */
    for (const style of styles) { const own = /line/.test(style) ? open : full, svg = renderIcon(g, { style, uid: 'u', color: /glass|layered|color|soft|3d/.test(style) ? undefined : '#000' }), a = alpha(svg), wrong = validateSvg(svg)[0] ?? (/NaN|undefined/.test(svg) ? 'a number is missing' : /<mask/.test(svg) ? 'uses a mask' : ''); if (wrong) bad.push(`${g.id}/${style}: ${wrong}`); let out = 0, kept = 0, total = 0; const has = (j: number) => { const x = j % N, y = (j - x) / N; for (let v = Math.max(0, y - 1); v <= Math.min(N - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(N - 1, x + 1); u++) if (a[v * N + u] > 40) return true; return false; }; for (let j = 0; j < a.length; j++) { if (a[j] > 40 && !zone[j]) out++; if (own[j]) { total++; if (has(j)) kept++; } } done++;
      if (out > 3) bad.push(`${g.id}/${style}: ${out} px away from the drawing`); // Overlaps hide some lines, and pixels round thin points off.
      if (kept < total * (style === 'pixel' ? .75 : least)) bad.push(`${g.id}/${style}: only ${Math.round(kept / total * 100)}% of the drawing is there`); }
  }
  return { bad, done };
}
if (process.env.PART) process.send!(run(+process.env.PART - 1), () => process.exit(0));
else {
  const r = await Promise.all(Array.from({ length: W }, (_, k) => new Promise<ReturnType<typeof run>>((ok, no) => { const w = fork(new URL(import.meta.url), process.argv.slice(2), { env: { ...process.env, PART: String(k + 1) }, execArgv: process.execArgv }); w.on('message', (m) => ok(m as ReturnType<typeof run>)); w.on('exit', (c) => c && no(new Error('A worker stopped.'))); })));
  const bad = r.flatMap((x) => x.bad), by: Record<string, number> = {}; for (const b of bad) { const s = b.split('/')[1].split(':')[0]; by[s] = (by[s] ?? 0) + 1; }
  if (!only) writeFileSync('ICON_STYLE_VALIDATION.json', JSON.stringify({ note: 'Every icon rendered in every style at 32 px and compared with its own drawing.', styles, icons: GLYPHS.length, rendered: r.reduce((a, x) => a + x.done, 0), failed: bad.length, problems: bad.sort() }, null, 1));
  console.log(`${r.reduce((a, x) => a + x.done, 0).toLocaleString('en')} renderings checked, ${bad.length} fail`, by); console.log(bad.slice(0, +(process.env.SHOW ?? 30)).join('\n')); process.exit(bad.length ? 1 : 0);
}
