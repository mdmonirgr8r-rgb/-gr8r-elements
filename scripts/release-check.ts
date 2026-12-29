/** Stops a release until a person has approved every sound in use. Private Vercel previews may build without it, production may not. Run: npm run release:check */
import { existsSync, readFileSync } from 'node:fs';
import { ACCENT, GLYPHS, SOUND_STATES } from '../packages/core/src/index';
if (process.env.VERCEL_ENV === 'preview') { console.log('Preview build. The sound review is checked before production only.'); if (!process.env.DATABASE_URL) console.warn('WARNING: DATABASE_URL is not set for Preview. Accounts and saving will be off on this deployment.'); process.exit(0); }
/* A production site without a database would lose everything people make, so it is not built at all. */
if (process.env.VERCEL_ENV === 'production') { const e = process.env, open = [!e.DATABASE_URL && 'DATABASE_URL', !e.CREDENTIALS_KEY && 'CREDENTIALS_KEY'].filter(Boolean); if (open.length) { console.error(`Release stopped. Set ${open.join(' and ')} for Production first.`); process.exit(1); } }
const FILE = 'docs/sound-approvals.json', used = [...new Set([...GLYPHS.map((g) => g.sound), ...Object.values(ACCENT), 'tap', ...Object.values(SOUND_STATES).flatMap((s) => [s.on, s.off])])].sort();
const said: Record<string, { verdict?: string | null }> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}, open = used.filter((id) => said[id]?.verdict !== 'approved');
if (GLYPHS.length < 10_000) { console.error(`Only ${GLYPHS.length} icons in the library.`); process.exit(1); }
if (open.length) { console.error(`Release stopped. ${used.length - open.length} of ${used.length} sounds are approved by a listener. Waiting: ${open.slice(0, 12).join(', ')}${open.length > 12 ? ' and more' : ''}.`); process.exit(1); }
console.log(`${GLYPHS.length} icons, all ${used.length} sounds approved by a listener.`);
