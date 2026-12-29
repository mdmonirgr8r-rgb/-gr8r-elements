/** Gives every symbol the same clear space inside its frame: those that come too close to the edge are drawn a little smaller. Run: npx tsx scripts/fit-marks.ts */
import { writeFileSync } from 'node:fs';
import { FRAMES } from '../packages/core/src/glyphs/frames';
import { INNER, MARKS } from '../packages/core/src/glyphs/marks';
import { toCubics } from '../packages/core/src/path';
import { apart, both, inked, join, region, size } from '../packages/core/src/solid';
const CLEAR = 1.05, W = 1.5, LEAST = .78;
const put = (d: string, x: number, y: number, k: number) => toCubics(d).map((s) => { const P = (p: number[]) => `${(x + p[0] * k).toFixed(3)} ${(y + p[1] * k).toFixed(3)}`; return `M${P(s.start)}${s.curves.map((c) => `C${c.map((p) => P(p as number[])).join(' ')}`).join('')}${s.closed ? 'Z' : ''}`; }).join('');
const lines: string[] = []; let n = 0, all = 0, tight = 0;
for (const f of FRAMES) {
  const [x, y, k] = f.at, q = f.shape, wall = join(inked((q.x ? '' : q.b ?? '') + (q.s ?? ''), W), inked((q.d ?? '') + (q.o ?? ''), W), region(q.f), region(q.g)), here: string[] = [];
  for (const m of MARKS) {
    if (!f.g.includes(m.g) || (f.not ?? '').split(' ').includes(m.id)) continue; all++;
    const inner = INNER[m.id], d = inner ? undefined : m.d, solid = inner ? inner[1] : m.f, clear = (s: number) => { const a = join(d ? inked(put(d, x, y, s), W) : [], solid ? region(put(solid, x, y, s)) : []); return size(both(a, wall)) > .01 ? 0 : apart(a, wall, 6); };
    if (clear(k) >= CLEAR) continue; let s = k; while (s > k * LEAST && clear(s) < CLEAR) s -= .02; if (clear(s) < .5) tight++; here.push(`${m.id} ${s.toFixed(2).replace(/^0/, '')}`); n++;
  }
  if (here.length) lines.push(`${f.id}: ${here.join(' ')}`);
}
writeFileSync('packages/core/src/glyphs/snug.ts', `/** Written by \`npx tsx scripts/fit-marks.ts\`. Symbols drawn a little smaller than their frame allows for most, so every one keeps the same clear space to the edge. */\nexport const SNUG = '${lines.join('|')}';\n`);
console.log(`${n} of ${all} symbols drawn smaller, ${tight} still close to the edge`);
