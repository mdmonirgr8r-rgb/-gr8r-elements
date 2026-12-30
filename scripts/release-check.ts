/**
 * Runs before every Vercel build and says what is still open. Run: npm run release:check
 * The owner asked on 29 December 2026 to release the site once the preview passes, and to get a list of sounds to listen to afterwards.
 * So sounds that nobody has heard yet are reported and do not stop a release. A sound that a listener rejected still does.
 */
import { existsSync, readFileSync } from 'node:fs';
import { ACCENT, GLYPHS, SOUND_STATES } from '../packages/core/src/index';
const e = process.env, live = e.VERCEL_ENV === 'production', FILE = 'docs/sound-approvals.json', stop = (why: string) => { console.error(`Release stopped. ${why}`); process.exit(1); };
if (GLYPHS.length < 10_000) stop(`Only ${GLYPHS.length} icons in the library.`);
/* Without a database the server refuses accounts and saving, and says so on the page. The library itself needs none. A key without a database, or the other way round, is a half finished setup. */
if (!e.DATABASE_URL) console.warn(`WARNING: DATABASE_URL is not set${live ? ' for Production' : ''}. Accounts and saving are off on this deployment. Icons, search, copy, download, motion and sound work.`);
else if (live && !e.CREDENTIALS_KEY) stop('Production has a database but no CREDENTIALS_KEY.');
const used = [...new Set([...GLYPHS.map((g) => g.sound), ...Object.values(ACCENT), 'tap', ...Object.values(SOUND_STATES).flatMap((s) => [s.on, s.off])])].sort();
const said: Record<string, { verdict?: string | null }> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}, by = (v: string) => used.filter((id) => said[id]?.verdict === v), no = by('rejected'), yes = by('approved').length;
if (no.length) stop(`A listener rejected ${no.length} sounds: ${no.join(', ')}.`);
const lost = used.filter((id) => !existsSync(`public/sounds/hover/${id}.mp3`) || !existsSync(`public/sounds/hover/${id}.ogg`)); if (lost.length) stop(`Sound files are missing: ${lost.join(', ')}.`);
if (yes < used.length) console.warn(`WARNING: ${yes} of ${used.length} sounds are approved by a listener. The others passed the measurements only. SOUNDS.md says which to hear first.`);
console.log(`${GLYPHS.length} icons, ${used.length} sounds, all files present.`);
