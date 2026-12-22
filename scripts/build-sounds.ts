/**
 * LUMORA sound design. Every effect is synthesised here from physical-style models (modal resonators,
 * filtered noise, short FM) and rendered to compressed audio. Nothing is sampled from third parties.
 * Run: npm run build:sounds   (needs ffmpeg)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const SR = 48000, OUT = 'public/sounds';
type Buf = Float32Array;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const make = (ms: number, fn: (t: number, i: number) => number): Buf => Float32Array.from({ length: Math.round((ms / 1000) * SR) }, (_, i) => fn(i / SR, i));
const add = (...bs: [Buf, number, number?][]): Buf => { const n = Math.max(...bs.map(([b, , at = 0]) => b.length + Math.round((at / 1000) * SR))), o = new Float32Array(n); for (const [b, g, at = 0] of bs) { const k = Math.round((at / 1000) * SR); for (let i = 0; i < b.length; i++) o[i + k] += b[i] * g; } return o; };
const atk = (t: number, a: number) => Math.min(1, t / a);
/** Struck resonator: partial = [ratio, gain, decay seconds]. */
const modal = (f: number, ms: number, partials: [number, number, number][], a = 0.0015) => make(ms, (t) => atk(t, a) * partials.reduce((s, [r, g, d]) => s + g * Math.sin(2 * Math.PI * f * r * t) * Math.exp(-t / d), 0));
const fm = (f: number, ms: number, ratio: number, idx: number, d: number, bend = 0) => make(ms, (t) => { const e = Math.exp(-t / d), p = f * (t + (bend * t * t) / 2); return atk(t, 0.002) * e * Math.sin(2 * Math.PI * p + idx * e * Math.sin(2 * Math.PI * p * ratio)); });
/** Noise through a two-pole bandpass that can glide. */
const air = (ms: number, f0: number, f1: number, q: number, shape: (u: number) => number) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const n = (ms / 1000) * SR; return make(ms, (_, i) => { const u = i / n, w = (2 * Math.PI * (f0 * (f1 / f0) ** u)) / SR, al = Math.sin(w) / (2 * q), x = rnd(), y = (al * (x - x2) + 2 * Math.cos(w) * y1 - (1 - al) * y2) / (1 + al); x2 = x1; x1 = x; y2 = y1; y1 = y; return y * shape(u); }); };
const low = (b: Buf, fc: number) => { const k = 1 - Math.exp((-2 * Math.PI * fc) / SR); let y = 0, z = 0; return b.map((x) => { y += k * (x - y); z += k * (y - z); return z; }); };
/** Small diffuse room, so short sounds end naturally instead of being cut. */
const room = (b: Buf, wet: number, ms: number) => { const o = new Float32Array(b.length + Math.round((ms / 1000) * SR)); o.set(b); for (const [d, g] of [[1117, .7], [1559, .66], [2011, .6], [2503, .55]] as const) { const line = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < o.length; i++) { const y = line[p]; lp += .45 * (y - lp); line[p] = (i < b.length ? b[i] : 0) + lp * g; p = (p + 1) % d; o[i] += y * wet * .25; } } return o; };
const crush = (b: Buf, hold: number, bits: number) => { const q = 2 ** bits; let h = 0; return b.map((x, i) => (i % hold ? h : (h = Math.round(x * q) / q))); };
const finish = (b: Buf, peak: number) => { const m = b.reduce((a, x) => Math.max(a, Math.abs(x)), 1e-9), n = b.length, fade = Math.min(n, SR * .012); return b.map((x, i) => (x / m) * peak * Math.min(1, (n - i) / fade)); };
const semi = (f: number, n: number) => f * 2 ** (n / 12);

// ---------- hover: one voice per icon family, plus object sounds ----------
const glass = (f: number, ms = 420) => room(modal(f, ms, [[1, .8, .11], [2.76, .34, .06], [5.4, .12, .025], [1.004, .4, .13]], .003), .5, 120);
const hover: Record<string, Buf> = {
  'glass-chime': glass(1568),
  'pixel-tick': add([crush(make(26, (t) => Math.sign(Math.sin(2 * Math.PI * 1320 * t)) * Math.exp(-t / .009)), 6, 4), .5], [crush(make(22, (t) => Math.sign(Math.sin(2 * Math.PI * 1980 * t)) * Math.exp(-t / .007)), 6, 4), .35, 22]),
  'layered-tap': room(add([modal(262, 130, [[1, .9, .03], [2.1, .3, .015], [3.9, .12, .008]]), 1], [low(air(18, 900, 500, 1.2, (u) => 1 - u), 2400), 1.2]), .25, 60),
  'line-tick': modal(1046, 70, [[1, .8, .014], [2, .2, .007]], .001),
  'object-spatial': room(add([fm(196, 260, 1.5, .8, .07, -1.2), 1], [modal(588, 200, [[1, .3, .05]]), .5, 12]), .7, 180),
  'motion-swish': low(air(190, 700, 2600, 1.4, (u) => Math.sin(Math.PI * u) ** 1.6), 5200),
  'soft-hover': low(modal(660, 110, [[1, .9, .026], [2, .12, .012]], .005), 3200),
  'bell-ring': room(add([modal(1318, 520, [[1, .7, .15], [2.4, .32, .09], [3.8, .12, .04]]), 1], [modal(1318, 480, [[1, .6, .14], [2.4, .3, .08]]), .6, 110]), .4, 120),
  'heart-beat': low(add([fm(92, 130, 1, .6, .034, -3), 1], [fm(78, 150, 1, .5, .04, -3), .8, 190]), 900),
  'camera-shutter': add([air(16, 3200, 1800, .9, (u) => (1 - u) ** 2), 1], [modal(420, 40, [[1, .5, .008]]), .5], [air(22, 2400, 1200, .9, (u) => (1 - u) ** 2), .8, 62], [modal(320, 40, [[1, .5, .009]]), .5, 62]),
  'lock-click': add([modal(1900, 40, [[1, .5, .006], [1.62, .4, .005]]), 1], [modal(880, 70, [[1, .7, .012], [2.3, .3, .006]]), 1, 58]),
  'paper-slide': low(air(170, 3400, 5200, .7, (u) => Math.sin(Math.PI * u ** .6) * (.7 + .3 * Math.sin(u * 60))), 8000),
  'water-drop': room(make(120, (t) => atk(t, .002) * Math.exp(-t / .03) * Math.sin(2 * Math.PI * (620 * t + 3800 * t * t))), .5, 120),
};
// ---------- interaction packs: same events, five materials ----------
type Voice = (f: number, len?: number) => Buf;
const packs: Record<string, { v: Voice; root: number; tail: (b: Buf) => Buf; gain: number }> = {
  soft: { root: 523, gain: .5, v: (f, l = 1) => low(modal(f, 170 * l, [[1, .9, .045 * l], [2, .14, .02 * l]], .004), 2800), tail: (b) => room(b, .25, 80) },
  minimal: { root: 880, gain: .42, v: (f, l = 1) => modal(f, 60 * l, [[1, .9, .012 * l]], .001), tail: (b) => b },
  digital: { root: 659, gain: .34, v: (f, l = 1) => crush(make(70 * l, (t) => (Math.abs(((f * t) % 1) * 4 - 2) - 1) * Math.exp(-t / (.024 * l)) * atk(t, .001)), 4, 5), tail: (b) => b },
  glass: { root: 1047, gain: .42, v: (f, l = 1) => modal(f, 330 * l, [[1, .8, .08 * l], [2.76, .3, .045], [5.4, .1, .02]], .002), tail: (b) => room(b, .5, 150) },
  studio: { root: 392, gain: .52, v: (f, l = 1) => add([modal(f, 190 * l, [[1, .8, .05 * l], [3.93, .2, .012], [9.2, .06, .005]], .0012), 1], [low(air(9, 2600, 1500, 1, (u) => 1 - u), 4000), .5]), tail: (b) => room(b, .3, 90) },
};
const events: Record<string, (v: Voice, r: number) => Buf> = {
  hover: (v, r) => v(semi(r, 7), .6),
  click: (v, r) => v(r, .7),
  select: (v, r) => add([v(r, .6), .8], [v(semi(r, 5), .8), 1, 55]),
  deselect: (v, r) => add([v(semi(r, 5), .6), .8], [v(r, .7), .8, 55]),
  copy: (v, r) => add([v(semi(r, 7), .6), .8], [v(semi(r, 12), 1), 1, 70]),
  favorite: (v, r) => add([v(semi(r, 4), .6), .7], [v(semi(r, 7), .7), .8, 60], [v(semi(r, 11), 1.2), 1, 120]),
  collection: (v, r) => add([v(r, .7), .9], [v(semi(r, 7), .9), .9, 85]),
  animation: (v, r) => add([low(air(150, 900, 2800, 1.6, (u) => Math.sin(Math.PI * u) ** 2), 5000), .7], [v(semi(r, 9), .6), .5, 90]),
  download: (v, r) => add([v(semi(r, 12), .6), .7], [v(semi(r, 7), .7), .8, 70], [v(r, 1.1), 1, 140]),
  export: (v, r) => add([v(r, .7), .7], [v(semi(r, 4), .7), .75, 80], [v(semi(r, 7), .8), .8, 160], [v(semi(r, 12), 1.5), 1, 240]),
};
const wav = (b: Buf) => { const d = Buffer.alloc(44 + b.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + b.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(b.length * 2, 40); b.forEach((x, i) => d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2)); return d; };
const save = (name: string, b: Buf) => {
  const tmp = join(tmpdir(), `lumora-${name.replace(/\//g, '-')}.wav`); writeFileSync(tmp, wav(b));
  mkdirSync(join(OUT, name.split('/').slice(0, -1).join('/')), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '4', `${OUT}/${name}.ogg`]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '96k', `${OUT}/${name}.mp3`]);
  rmSync(tmp);
};
const manifest: { hover: Record<string, number>; packs: Record<string, Record<string, [number, number]>> } = { hover: {}, packs: {} };
for (const [k, b] of Object.entries(hover)) { save(`hover/${k}`, finish(b, .3)); manifest.hover[k] = Math.round((b.length / SR) * 1000); }
for (const [name, p] of Object.entries(packs)) {
  let at = 60; const parts: [Buf, number, number][] = []; manifest.packs[name] = {};
  for (const [ev, fn] of Object.entries(events)) { const b = finish(p.tail(fn(p.v, p.root)), p.gain * (ev === 'hover' ? .5 : 1)), ms = Math.ceil((b.length / SR) * 1000); parts.push([b, 1, at]); manifest.packs[name][ev] = [at, ms]; at += ms + 90; }
  save(`packs/${name}`, add(...parts, [new Float32Array(SR / 10), 0, at]));
}
writeFileSync('lib/audio/manifest.json', JSON.stringify(manifest, null, 1));
console.log(Object.keys(hover).length, 'hover sounds,', Object.keys(packs).length, 'packs,', Object.keys(events).length, 'events each');
