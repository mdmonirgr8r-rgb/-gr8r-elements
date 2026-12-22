/**
 * Measures every sound file and writes ICON_SOUND_VALIDATION.json. Needs ffmpeg. Run: npm run validate:sounds
 * Measuring is not listening: a sound stays "pending" until a person's verdict is in docs/sound-approvals.json.
 */
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GLYPHS, SOUND_STATES, soundOf } from '../packages/core/src/index';
import { NOTES } from './sound-notes';
const DIR = 'public/sounds/hover', RATE = 48000, r = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
type Verdict = { verdict: 'approved' | 'rejected'; note?: string; at?: string };
const verdicts: Record<string, Verdict> = existsSync('docs/sound-approvals.json') ? JSON.parse(readFileSync('docs/sound-approvals.json', 'utf8')) : {};
const decode = (f: string) => new Promise<Float32Array>((ok, no) => execFile('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 26 }, (e, out, err) => (e || err.length ? no(new Error(String(err) || e!.message)) : ok(new Float32Array(new Uint8Array(out).buffer)))));
const users = new Map<string, string[]>(), also = new Map<string, string[]>();
for (const g of GLYPHS) { const s = soundOf(g); users.set(s.profileId, [...(users.get(s.profileId) ?? []), g.id]); for (const x of new Set(Object.values(s.states ?? {}))) also.set(x, [...(also.get(x) ?? []), g.id]); }
const ids = [...new Set([...users.keys(), ...also.keys()])].sort(), files = new Set(readdirSync(DIR));
async function check(id: string) {
  const problems: string[] = [], m: Record<string, { peak: number; ms: number; rmsDb: number; startMs: number; silent: number; tailMs: number }> = {};
  for (const ext of ['ogg', 'mp3']) {
    if (!files.has(`${id}.${ext}`)) { problems.push(`${ext} missing`); continue; }
    try {
      const a = await decode(`${DIR}/${id}.${ext}`); let peak = 0, sum = 0; for (const v of a) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
      const loud = peak * .02, on = a.findIndex((v) => Math.abs(v) > loud); let quiet = 0; const w = RATE / 100; for (let i = 0; i < a.length; i += w) { let p = 0; for (let j = i; j < Math.min(a.length, i + w); j++) p = Math.max(p, Math.abs(a[j])); if (p < .001) quiet++; }
      const q = m[ext] = { peak: r(peak, 3), ms: Math.round(a.length / RATE * 1000), rmsDb: r(10 * Math.log10(sum / a.length || 1e-9), 1), startMs: Math.round(on / RATE * 1000), silent: r(quiet / Math.ceil(a.length / w)), tailMs: Math.round((a.length - 1 - a.findLastIndex((v) => Math.abs(v) >= .001)) / RATE * 1000) };
      if (q.peak < .02) problems.push(`${ext} is silent`); if (q.peak >= .99) problems.push(`${ext} clips`); if (q.ms < 40 || q.ms > 1600) problems.push(`${ext} length ${q.ms} ms`); if (q.startMs > 80) problems.push(`${ext} starts late`); if (q.tailMs > 300) problems.push(`${ext} ends in ${q.tailMs} ms of dead air`); // Gaps inside a sound are fine: two taps of a cane, a clock tick.
    } catch (e) { problems.push(`${ext} does not decode: ${(e as Error).message.trim()}`); }
  }
  if (!NOTES[id]) problems.push('no description'); const v = verdicts[id];
  return { id, description: NOTES[id], icons: users.get(id)?.length ?? 0, stateSoundFor: also.get(id) ?? [], examples: (users.get(id) ?? []).slice(0, 5), measured: m, technical: problems.length ? 'failed' : 'passed', problems, humanListening: (v?.verdict ?? 'pending') as Verdict['verdict'] | 'pending', ...(v?.note ? { listenerNote: v.note } : {}) };
}
const out: Awaited<ReturnType<typeof check>>[] = [], todo = [...ids]; await Promise.all(Array.from({ length: 6 }, async () => { for (let id = todo.shift(); id; id = todo.shift()) out.push(await check(id)); })); out.sort((a, b) => a.id.localeCompare(b.id));
const n = (f: (x: (typeof out)[number]) => boolean) => out.filter(f).length, share = [...users.values()].map((l) => l.length).sort((a, b) => b - a);
const summary = { soundProfiles: out.length, technicallyPassed: n((x) => x.technical === 'passed'), technicallyFailed: n((x) => x.technical === 'failed'), iconsWithSound: [...users.values()].reduce((a, l) => a + l.length, 0), iconsWithoutSound: GLYPHS.length - [...users.values()].reduce((a, l) => a + l.length, 0), twoStateIcons: Object.keys(SOUND_STATES).length, mostIconsOnOneSound: share[0], humanApproved: n((x) => x.humanListening === 'approved'), humanRejected: n((x) => x.humanListening === 'rejected'), humanPending: n((x) => x.humanListening === 'pending') };
writeFileSync('ICON_SOUND_VALIDATION.json', JSON.stringify({ note: 'Technical results are measured. Human listening is recorded only from a person\'s verdict.', summary, profiles: out }, null, 1)); console.log(summary); for (const x of out) if (x.problems.length) console.log(x.id, x.problems.join(', ')); process.exit(summary.technicallyFailed ? 1 : 0);
