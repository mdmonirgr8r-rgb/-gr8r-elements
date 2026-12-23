/** Stops a release until a person has approved every sound in use. Private Vercel previews may build without it, production may not. Run: npm run release:check */
import { existsSync, readFileSync } from 'node:fs';
import { GLYPHS, SOUND_STATES } from '../packages/core/src/index';
if (process.env.VERCEL_ENV === 'preview') { console.log('Preview build. The sound review is checked before production only.'); process.exit(0); }
const FILE = 'docs/sound-approvals.json', used = [...new Set([...GLYPHS.map((g) => g.sound), ...Object.values(SOUND_STATES).flatMap((s) => [s.on, s.off])])].sort();
const said: Record<string, { verdict?: string | null }> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}, open = used.filter((id) => said[id]?.verdict !== 'approved');
if (GLYPHS.length < 10_000) { console.error(`Only ${GLYPHS.length} icons in the library.`); process.exit(1); }
if (open.length) { console.error(`Release stopped. ${used.length - open.length} of ${used.length} sounds are approved by a listener. Waiting: ${open.slice(0, 12).join(', ')}${open.length > 12 ? ' and more' : ''}.`); process.exit(1); }
console.log(`${GLYPHS.length} icons, all ${used.length} sounds approved by a listener.`);
