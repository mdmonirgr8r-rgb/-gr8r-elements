/** Builds the listening page: a private page where a person hears each sound and approves or rejects it. Run: npm run build:sound-review [folder] */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GLYPH_MAP, GLYPHS, renderIcon, SOUND_STATES, soundOf } from '../packages/core/src/index';
import { NOTES } from './sound-notes';
const OUT = process.argv[2] ?? '.data/sound-review', RATE = 8000; mkdirSync(OUT, { recursive: true });
/** Loudness per pitch band over time, which is close enough to how alike two sounds seem. */
const print = (f: string) => { const o = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']), a = new Float32Array(new Uint8Array(o).buffer), v: number[] = [];
  for (let t = 0; t < 24; t++) for (let b = 0; b < 14; b++) { const w = (2 * Math.PI * 110 * 1.33 ** b) / RATE, k = 2 * Math.cos(w); let p = 0, q = 0; for (let i = t * 240; i < t * 240 + 240; i++) { const s = (a[i] ?? 0) + k * p - q; q = p; p = s; } v.push(Math.log(Math.sqrt(Math.max(0, p * p + q * q - k * p * q)) + .05)); }
  return v; };
const uses = new Map<string, string[]>(); for (const g of GLYPHS) { const s = soundOf(g); for (const x of new Set([s.profileId, ...Object.values(s.states ?? {})])) uses.set(x, [...(uses.get(x) ?? []), g.id]); }
const ids = [...uses.keys()].sort((a, b) => uses.get(b)!.length - uses.get(a)!.length), prints = new Map(ids.map((i) => [i, print(`public/sounds/hover/${i}.mp3`)])), avg = prints.get(ids[0])!.map((_, i) => ids.reduce((s, x) => s + prints.get(x)![i], 0) / ids.length);
for (const [k, v] of prints) { const c = v.map((x, i) => x - avg[i]), n = Math.hypot(...c); prints.set(k, c.map((x) => x / n)); }
const near = (id: string) => ids.filter((x) => x !== id).map((x) => [x, prints.get(id)!.reduce((s, v, i) => s + v * prints.get(x)![i], 0)] as const).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x]) => x);
const face = (id: string) => { const own = GLYPH_MAP.get(id), all = uses.get(id)!.map((x) => GLYPH_MAP.get(x)!); return own && soundOf(own).profileId === id ? own : all.find((g) => g.kind === 'glyph') ?? all[0]; };
const sounds = ids.map((id) => { const g = face(id), l = uses.get(id)!, show = [g.id, ...l.filter((x) => x !== g.id && GLYPH_MAP.get(x)!.kind === 'glyph'), ...l.filter((x) => x !== g.id && GLYPH_MAP.get(x)!.kind !== 'glyph')].slice(0, 6);
  return { id, note: NOTES[id], count: l.length, state: Object.entries(SOUND_STATES).filter(([, s]) => s.on === id || s.off === id).map(([k, s]) => `${GLYPH_MAP.get(k)!.name}, ${soundOf(GLYPH_MAP.get(k)!).labels![s.on === id ? 0 : 1].toLowerCase()}`).slice(0, 4), near: near(id), icons: show.map((x) => { const i = GLYPH_MAP.get(x)!, s = soundOf(i); return { name: i.name, rate: s.profileId === id ? s.rate : 1, svg: renderIcon(i, { style: 'line', size: 48, uid: `s-${id}-${x}`, color: 'currentColor' }) }; }) }; });
writeFileSync(`${OUT}/sounds.json`, `[\n${sounds.map((s) => JSON.stringify(s)).join(',\n')}\n]`);
writeFileSync(`${OUT}/icons.json`, `[\n${GLYPHS.map((g) => JSON.stringify([g.name, soundOf(g).profileId])).join(',\n')}\n]`);
writeFileSync(`${OUT}/audio.json`, `[\n${ids.map((i) => JSON.stringify([i, readFileSync(`public/sounds/hover/${i}.mp3`).toString('base64')])).join(',\n')}\n]`);
writeFileSync(`${OUT}/index.html`, readFileSync('scripts/sound-review.html', 'utf8')); console.log(`${ids.length} sounds, ${GLYPHS.length} icons, written to ${OUT}`);
