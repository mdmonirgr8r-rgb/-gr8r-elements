import { AVATAR_CSS, eye, face, mouth, sign } from './rig';
import solids from './solids.json';
import type { AvatarMeta, AvatarState, Drawing, Face, MouthKind, RenderOptions } from './types';

const n = (v: number) => +v.toFixed(3), hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
interface Solid { gap: number; y: number; m: number | null; eye: Face['eye']; size: number; color: string; lid?: string; mouth: MouthKind; x: number; flat: number; w: number; z: number[] }
export const SOLIDS = solids as unknown as Record<string, Solid>;
/** Three points on a rendered head. CSS turns them with the picture, by the same steps of 6 degrees. */
function solidFace(id: string, state: AvatarState): string {
  const s = SOLIDS[id], put = (x: number, y: number, z: number, inner: string) => { const k = (100 * 4.6) / 0.94 / (7.22 - z); return `<g class="gv-3" style="--x:${n(x * k)};--z:${n(z * k)};--y:${n(100 - k * (y * 0.997 - z * 0.076))};--n:${s.flat ? 0 : n(Math.atan2(x, Math.max(0.2, z)))}">${inner}</g>`; }, e = (k: -1 | 1) => `<g class="gv-e">${eye(s, state, k)}</g>`;
  const eyes = s.gap ? put(s.x - s.gap, s.y, s.z[0], e(-1)) + put(s.x + s.gap, s.y, s.z[1], e(1)) : put(s.x, s.y, s.z[0], e(1));
  return `<g transform="translate(100 0)">${eyes}${s.m === null ? '' : put(s.x, s.m, s.z[2], `<g class="gv-o">${mouth({ y: 0, w: s.w, kind: s.mouth }, state, s.color)}</g>`)}</g>`;
}
/** The nearest time that fits into the loop a whole number of times. */
const fit = (p: number, max: number) => [max, 3.6, 1.8, 1.2, 0.9, 0.72].filter((v) => v <= max).reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
/** The pieces of an avatar. Only the face, the signs and the name of the state differ from one state to the next. */
export function avatarParts(a: AvatarMeta, d: Drawing | null, o: RenderOptions = {}) {
  const state = o.state ?? 'idle', uid = o.uid ?? `a${hash(a.id) % 9973}`, seed = hash(a.id), px = a.pack === 'pixel', still = !o.animated, solid = a.pack === 'solid' || a.pack === 'robots', at = d?.sign ?? (solid ? [166, 34] as const : [164, 34] as const), air = a.id === 'orbit' || a.id === 'skipp' || a.id === 'quip', sh = d ? (d.shadow === undefined ? [100, 181, 46] : d.shadow) : [100, a.id === 'orbit' || a.id === 'skipp' ? 186 : 181, 50];
  const time = o.loop ? '--bl:3.6s;--tu:7.2s;--p:3.6s' : `--bl:${n(4.2 + (seed % 23) / 10)}s;--tu:${n(8 + (seed % 41) / 10)}s`, vars = `${time}${o.at === undefined ? '' : `;--at:${n(o.at)}s`}`, picture = o.picture ?? ((f: string) => `/avatars/solid/${f}`);
  const art = solid ? (o.large ? `<image href="${picture(`${a.id}-large.webp`)}" width="200" height="200"/>` : `<svg x="0" y="0" width="200" height="200" viewBox="0 0 200 200"><g class="gv-strip"${still ? ' style="transform:translateX(-1200px)"' : ''}><image href="${picture(`${a.id}.webp`)}" width="2600" height="200" preserveAspectRatio="none"/></g></svg>`) : `${d!.back ?? ''}${d!.body}`, bg = o.background && o.background !== 'none' ? `<rect width="200" height="200" rx="${o.radius ?? 0}" fill="${o.background}"/>` : '';
  const parts = {
    head: `${o.styles ? `<style>${AVATAR_CSS.replace(/</g, '&lt;')}</style>` : ''}${bg}<g class="gv-turn">${sh ? `<ellipse class="gv-sh" cx="${sh[0]}" cy="${sh[1]}" rx="${sh[2]}" ry="${n(sh[2] * 0.11)}" fill="#1a1626" fill-opacity=".13"/>` : ''}<g class="gv-m"><g class="gv-b${d?.move === 'float' || air ? ' gv-float' : ''}">${art}`,
    face: solid ? solidFace(a.id, state) : face(d!.face, state), tail: `${d?.front ?? ''}</g></g></g>`, sign: sign(state, at, px), vars, state,
  };
  const ready = (x: string) => { const y = x.replace(/§/g, uid); return o.loop ? y.replace(/--p:([\d.]+)s/g, (_, p) => `--p:${fit(+p, state === 'sleeping' ? 3.6 : 7.2)}s`) : y; };
  return { ...parts, head: ready(parts.head), face: ready(parts.face), tail: ready(parts.tail) };
}
/** One avatar as an SVG that stands on its own. */
export function renderAvatar(a: AvatarMeta, d: Drawing | null, o: RenderOptions = {}): string {
  const p = avatarParts(a, d, o);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${o.size ? ` width="${o.size}" height="${o.size}"` : ''} class="gv${o.animated ? ' gv-a' : ''}${o.at === undefined ? '' : ' gv-paused'}" data-state="${p.state}" style="${p.vars}" ${o.title === '' ? 'aria-hidden="true"' : `role="img" aria-label="${o.title ?? a.name}"`}>${p.head}${p.face}${p.tail}${p.sign}</svg>`;
}
