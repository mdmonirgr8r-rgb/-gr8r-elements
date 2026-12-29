/**
 * Writes PROGRESS.md: every icon in every style, with its animation, its sound and the result of the checks.
 * Nothing is ticked by hand. Each mark comes from the last run of the check named in the file. Run: npm run progress
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GLYPHS, motionOf, soundOf, STYLES, type StyleId } from '../packages/core/src/index';
type Check = { problems: string[]; icons: number };
const load = <T>(f: string): T | null => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as T : null), n = (v: number) => v.toLocaleString('en');
const shapes = load<Check & { rendered: number }>('ICON_STYLE_VALIDATION.json'), sizes = load<Check & { rendered: number }>('ICON_SIZE_VALIDATION.json'), frames = load<Check & { played: number; movesAsOnePiece: Record<string, number> }>('ICON_FRAME_VALIDATION.json');
const motion = load<{ summary: { valid: number; icons: number }; icons: { id: string }[]; problems: unknown[] }>('ICON_MOTION_VALIDATION.json')!, sound = load<{ summary: { soundProfiles: number; technicallyPassed: number; humanApproved: number }; profiles: { id: string; technicalStatus?: string; technical?: string }[] }>('ICON_SOUND_VALIDATION.json')!, near = load<{ pairs: [string, string][] }>('scripts/icon-pairs/near-duplicates.json')!;
for (const [k, v] of Object.entries({ shapes, sizes, frames })) if (!v || v.icons !== GLYPHS.length) { console.error(`The ${k} check has not run for the ${GLYPHS.length} icons of the library.`); process.exit(1); }
/** "id/style: text" by icon and style. */
const by = (c: Check) => { const m = new Map<string, string[]>(); for (const p of c.problems) { const [key, ...rest] = p.split(': '); m.set(key, [...(m.get(key) ?? []), rest.join(': ')]); } return m; };
const S = by(shapes!), Z = by(sizes!), F = by(frames!), moves = new Set(motion.icons.map((x) => x.id)), files = (id: string) => existsSync(`public/sounds/hover/${id}.mp3`) && existsSync(`public/sounds/hover/${id}.ogg`), twin = new Map<string, string[]>();
for (const [a, b] of near.pairs) { twin.set(a, [...(twin.get(a) ?? []), b]); twin.set(b, [...(twin.get(b) ?? []), a]); }
const type = { glyph: 'base', pair: 'symbol', badge: 'badge' } as Record<string, string>, done = Object.fromEntries(STYLES.map((s) => [s, 0])) as Record<StyleId, number>;
let moving = 0, sounding = 0, clean = 0, look = 0; const kinds: Record<string, number> = {}, remarks: string[] = [];
const rows = GLYPHS.map((g) => {
  kinds[type[g.kind]] = (kinds[type[g.kind]] ?? 0) + 1; const cells = STYLES.map((s) => { const ok = !S.has(`${g.id}/${s}`); if (ok) done[s]++; return ok ? '1' : '0'; }), m = motionOf(g), v = soundOf(g), all = [v.profileId, v.accent, ...Object.values(v.states ?? {})].filter(Boolean) as string[], heard = all.every(files), move = moves.has(g.id); if (move) moving++; if (heard) sounding++;
  const notes = [...STYLES.flatMap((s) => [S, Z, F].flatMap((x) => (x.get(`${g.id}/${s}`) ?? []).map((t) => `${s}: ${t}`))), ...(move ? [] : ['no motion']), ...(heard ? [] : ['sound file missing'])]; if (notes.length) { look++; remarks.push(`- \`${g.id}\`: ${notes.join('; ')}`); } else clean++;
  return `|${g.id}|${type[g.kind]}|${cells.join('|')}|${g.anim.split('>').map((x) => x.split(':')[0]).join('+')} ${m.duration}|${[v.profileId, v.accent].filter(Boolean).join('+')}|${notes.length ? 'look' : 'ok'}${twin.has(g.id) ? `, like ${twin.get(g.id)!.join(' ')}` : ''}|`;
});
const cells = GLYPHS.length * STYLES.length, full = STYLES.reduce((s, x) => s + done[x], 0), one = Object.entries(frames!.movesAsOnePiece);
writeFileSync('PROGRESS.md', `# Progress

Every icon, every style, animation, sound and QA. Written by \`npm run progress\` from the results of the checks, not by hand.

| | Done | Of |
| --- | ---: | ---: |
| Icons x styles | ${n(full)} | ${n(cells)} |
| Icons with an animation of their own object | ${n(moving)} | ${n(GLYPHS.length)} |
| Animations played as frames, per style | ${n(frames!.played - frames!.problems.length)} | ${n(cells)} |
| Icons with a sound | ${n(sounding)} | ${n(GLYPHS.length)} |
| Sound files that passed the measurements | ${n(sound.summary.technicallyPassed)} | ${n(sound.summary.soundProfiles)} |
| Sounds approved by a person who listened | ${n(sound.summary.humanApproved)} | ${n(sound.summary.soundProfiles)} |
| Icons that passed every check | ${n(clean)} | ${n(GLYPHS.length)} |

${n(GLYPHS.length)} icons: ${n(kinds.base)} base drawings, ${n(kinds.symbol)} with a symbol in an object, ${n(kinds.badge)} with a badge. ${STYLES.length} styles.

| Style | Done |
| --- | ---: |
${STYLES.map((s) => `| \`${s}\` | ${n(done[s])} of ${n(GLYPHS.length)} |`).join('\n')}

## What each check does

| Column | Command | What it proves |
| --- | --- | --- |
| Styles | \`npm run check:shapes\` | The file is valid and not empty, nothing lies away from the drawing, no part of the drawing is missing |
| QA, sizes | \`npm run check:sizes\` | At 24, 48 and 500 px: inside the canvas, visible on white and on \`#141414\`, no loose crumbs |
| Animation | \`npm run validate:motion\` | 300 to 900 ms, only transform, opacity and line drawing, starts and ends at rest |
| QA, frames | \`npm run check:motion\` | In every style the first frame is the still picture and something moves after it |
| Sound | \`npm run validate:sounds\` | Files exist, length, loudness, clean start and end, no clipping |

These are measurements. The AI agent that drew the icons also looked at contact sheets of every base drawing and at samples of the combinations, not at all ${n(cells)} pictures one by one. No person has approved the sounds yet. The ones to hear first are listed in \`SOUNDS.md\`.${one.length ? `\n\nIn some styles the moving pieces are merged with the body. There the same movement is played by the whole icon: ${one.map(([k, v]) => `${k} ${n(v)}`).join(', ')}.` : ''}

## Known weak spots

- The badge stands free beside the object instead of being inlaid: key, barcode scanner, CCTV and smoke detector.
- Busy at 24 px: postage stamp, film roll, ID badge, binder, snail, cell tower, blurred face, globe and burger inside a small object.
- Medal with a symbol: the solid is a little narrower than the outline, because the ribbon is a separate piece.
- Repeated details (dots, slots, lines) near a badge: how many stay depends on the shape of the badge. It is the same in every style of one icon.
- more, more-vertical, drag-handle and braille are made of dots only, so their outline files hold no stroke.
- ${near.pairs.length} pairs of icons look almost the same at 24 px. They are marked with "like" in the table. None is deleted.

## Icons to look at again: ${n(look)}

${remarks.length ? remarks.slice(0, 400).join('\n') : 'None.'}${remarks.length > 400 ? `\n- and ${n(remarks.length - 400)} more, marked "look" in the table` : ''}

## How to continue after a break

Run the five checks above, then \`npm run progress\`. A \`0\` in the table or a "look" in the last column is unfinished work. Everything else is done and does not need to be made again.

## Matrix

\`1\` means drawn and checked in that style. Animation is the movement and its length in ms. In badges the second word is the movement or the sound of the badge.

|Icon|Type|${STYLES.join('|')}|Animation|Sound|QA|
|-|-|${STYLES.map(() => '-|').join('')}-|-|-|
${rows.join('\n')}
`);
console.log({ icons: GLYPHS.length, cells, full, moving, sounding, clean, look });
