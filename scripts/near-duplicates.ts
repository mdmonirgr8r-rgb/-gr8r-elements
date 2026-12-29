/** Compares every drawing with every other. Prints pairs that would look the same at 24 px.
 * With --fix it drops the later drawing of each pair and writes glyphs/clash.ts. Originals are never dropped. Run: npm run near-duplicates */
const LIMIT = 6; /* pixels out of 576 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { GLYPHS, renderIcon } from '../packages/core/src/index';
const SHARDS = 4, shard = process.env.SHARD === undefined ? -1 : +process.env.SHARD;
if (shard < 0) {
  const parts = await Promise.all(Array.from({ length: SHARDS }, (_, i) => new Promise<[number, string, string][]>((ok, no) => { let got: [number, string, string][] = []; const c = fork(new URL(import.meta.url), [], { env: { ...process.env, SHARD: String(i) }, execArgv: process.execArgv }); c.on('message', (m) => { got = m as typeof got; }); c.on('exit', (x) => (x ? no(new Error(`Part ${i} failed`)) : ok(got))); }))), out = parts.flat().sort((a, b) => a[0] - b[0]), n = GLYPHS.length;
  if (process.argv.includes('--fix')) {
    const { TOO_CLOSE } = await import('../packages/core/src/glyphs/clash'), rank = new Map(GLYPHS.map((g, i) => [g.id, (g.kind === 'glyph' ? 0 : g.version === '1.1.0' ? 1 : 2) * 1e6 + i])), gone = new Set(TOO_CLOSE.split(' ').filter(Boolean)), before = gone.size, left: string[] = [];
    const links = new Map<string, number>(); for (const [, a, b] of out) for (const x of [a, b]) links.set(x, (links.get(x) ?? 0) + 1);
    for (const [, a, b] of out) { if (gone.has(a) || gone.has(b)) continue; const [x, y] = [a, b].sort((p, q) => rank.get(q)! - rank.get(p)!), drop = rank.get(y)! >= 2e6 && links.get(y)! > links.get(x)! ? y : x; if (rank.get(drop)! < 1e6) left.push(`${a} ${b}`); else gone.add(drop); }
    writeFileSync('packages/core/src/glyphs/clash.ts', `/** Written by \`npm run near-duplicates -- --fix\`. Combinations left out because they look like another icon at 24 px. */\nexport const TOO_CLOSE = '${[...gone].sort().join(' ')}';\n`); console.log(`${gone.size - before} left out now, ${gone.size} in all. Original pairs to redraw: ${left.join(', ') || 'none'}`);
  }
  console.log(`${n} drawings, ${(n * (n - 1) / 2).toLocaleString('en')} pairs, ${out.length} too close`); if (process.argv[2] === 'list') console.log(out.map((x) => x.join(' ')).join('\n')); process.exitCode = out.length ? 1 : 0;
} else {
  const N = 24, C = 24, all = GLYPHS, n = all.length, bits = new Uint32Array(n * C); /* one 24 bit row per line, so a comparison is 24 XORs */
  all.forEach((g, i) => { const p = new Resvg(renderIcon(g, { style: 'line', color: '#000000', size: N, stroke: 1.5 }), { font: { loadSystemFonts: false } }).render().pixels; for (let y = 0; y < N; y++) { let w = 0; for (let x = 0; x < N; x++) if (p[(y * N + x) * 4 + 3] > 110) w |= 1 << x; bits[i * C + y] = w; } });
  const pop = (v: number) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; }, out: [number, string, string][] = [];
  for (let i = shard; i < n; i += SHARDS) for (let j = 0; j < i; j++) { let t = 0; const a = i * C, b = j * C; for (let y = 0; y < C && t < LIMIT; y++) t += pop(bits[a + y] ^ bits[b + y]); if (t < LIMIT) out.push([t, all[j].id, all[i].id]); }
  // Counting whole pixels finds the candidates. A symbol a few pixels wide is mostly soft edges, so the pair is then compared in shades of grey, the way a screen shows it.
  const grey = new Map<string, Uint8Array>(), of = new Map(all.map((g) => [g.id, g])), look = (id: string) => { let v = grey.get(id); if (!v) { const p = new Resvg(renderIcon(of.get(id)!, { style: 'line', color: '#000000', size: N, stroke: 1.5 }), { font: { loadSystemFonts: false } }).render().pixels; v = Uint8Array.from({ length: N * N }, (_, i) => p[i * 4 + 3]); grey.set(id, v); } return v; };
  const same = out.filter(([, a, b]) => { const p = look(a), q = look(b); return p.reduce((s, v, i) => s + Math.abs(v - q[i]) / 255, 0) < LIMIT; });
  process.send!(same, () => process.exit(0));
}
