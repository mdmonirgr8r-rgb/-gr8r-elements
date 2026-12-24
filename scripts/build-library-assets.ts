/** Pictures for the component previews, from what Elements already has: its avatars and its own renders. */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { avatarSvg, parseAvatar } from '../lib/content/avatars';
const AGENTS = { atlas: '0-2-3-5-1-0-0-3-6-1-4', scout: '0-4-1-1-2-1-0-2-1-4-2', verity: '0-0-1-1-1-0-0-3-2-1-2', quill: '0-5-3-3-3-0-0-1-1-1-0', forge: '0-3-2-1-0-1-2-2-0-0-3', echo: '0-1-2-2-1-0-0-0-2-4-4', jonas: '0-1-1-2-0-0-1-1-6-1-6', nils: '0-2-8-0-0-1-0-0-4-0-1' };
for (const [n, id] of Object.entries(AGENTS)) { const a = parseAvatar(id); if (!a) throw new Error(n); writeFileSync(`public/library/agents/${n}.svg`, avatarSvg(a, 128, false, n)); }
for (const n of ['jug', 'lamp', 'chair', 'vases', 'phones1', 'books', 'facade', 'stairs', 'clock', 'bottle', 'waves', 'tray']) await sharp(`public/email/art/${n}.jpg`).resize(720, 720, { fit: 'cover' }).webp({ quality: 80 }).toFile(`public/library/images/${n === 'phones1' ? 'headphones' : n}.webp`);
