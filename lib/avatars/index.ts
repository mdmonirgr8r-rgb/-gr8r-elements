import { AVATARS } from './meta';
import { SCULPTS, SOLIDS } from './render';
import { family } from './rig';
import { PACKS, type AvatarMeta, type Drawing, type Pack } from './types';
export { AVATARS, AVATAR_MAP } from './meta';
export { AVATAR_CSS, family } from './rig';
export { avatarParts, renderAvatar } from './render';
export * from './types';
type Set = Record<string, () => Drawing>;
/** The drawings of a pack are fetched when the first of them comes near the screen. The solid ones are pictures and need none. */
const LOAD: Record<Exclude<Pack, 'solid' | 'robots'>, () => Promise<Set>> = {
  isometric: () => import('./packs/isometric').then((m) => m.isometric), bots: () => import('./packs/bots').then((m) => m.bots), abstract: () => import('./packs/abstract').then((m) => m.abstract),
  geometric: () => import('./packs/geometric').then((m) => m.geometric), pixel: () => import('./packs/pixel').then((m) => m.pixel), illustrated: () => import('./packs/illustrated').then((m) => m.illustrated),
};
const made = new Map<string, Drawing>();
/** Rendered, and not drawn in code. */
export const isSolid = (a: AvatarMeta) => a.id in SOLIDS;
/** Sculpted for the second edition. */
export const isSculpted = (a: AvatarMeta) => a.id in SCULPTS;
export const drawingNow = (a: AvatarMeta): Drawing | null | undefined => (isSolid(a) ? null : made.get(a.id));
export async function drawing(a: AvatarMeta): Promise<Drawing | null> { if (isSolid(a)) return null; let d = made.get(a.id); if (!d) { d = (await LOAD[a.pack as Exclude<Pack, 'solid' | 'robots'>]())[a.id](); made.set(a.id, d); } return d; }
export const DIMENSION = (a: AvatarMeta) => (a.pack === 'isometric' ? 'Isometric' : isSolid(a) ? '3D' : '2D') as '3D' | '2D' | 'Isometric';
export const COLORS = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Brown', 'Neutral'] as const;
export const colorsOf = (a: AvatarMeta) => [...new Set(a.colors.map(family))];
const TEXT = new Map(AVATARS.map((a) => [a.id, [a.name, a.id, PACKS[a.pack], a.type, DIMENSION(a), a.note, ...a.tags, ...colorsOf(a)].join(' ').toLowerCase()]));
/** Every word has to be found. A hit in the name counts most. */
export function findAvatars(q: string, list: readonly AvatarMeta[] = AVATARS): AvatarMeta[] { const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return [...list]; const rank = (a: AvatarMeta) => (a.name.toLowerCase().startsWith(w[0]) ? 0 : a.tags.some((t) => t.startsWith(w[0])) ? 1 : 2); return list.filter((a) => w.every((x) => TEXT.get(a.id)!.includes(x))).sort((a, b) => rank(a) - rank(b)); }
