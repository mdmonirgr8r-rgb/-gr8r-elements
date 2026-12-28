'use client';
import { save, svgToBlob } from '@/lib/export';
import { AVATAR_CSS, avatarParts, drawing, isSolid, LOOP, renderAvatar, STATES, type AvatarMeta, type AvatarState, type RenderOptions } from './index';

export interface TakeOptions { state: AvatarState; size: number; background: string; radius: number }
/** Pictures of the rendered avatars, as text, so a file never points back to this site. */
const seen = new Map<string, Promise<string>>();
const inline = (f: string) => { let p = seen.get(f); if (!p) { p = fetch(`/avatars/solid/${f}`).then(async (r) => { if (!r.ok) throw new Error('The picture of this avatar did not load. Try again.'); const b = await r.blob(); return new Promise<string>((ok, no) => { const x = new FileReader(); x.onload = () => ok(x.result as string); x.onerror = no; x.readAsDataURL(b); }); }); p.catch(() => seen.delete(f)); seen.set(f, p); } return p; };
async function source(a: AvatarMeta, still: boolean): Promise<Pick<RenderOptions, 'picture' | 'large'>> { if (!isSolid(a.pack)) return {}; const src = await inline(still ? `${a.id}-large.webp` : `${a.id}.webp`); return { large: still, picture: () => src }; }
const look = (o: TakeOptions): RenderOptions => ({ state: o.state, size: o.size, background: o.background, radius: o.radius });
/** A drawing that can be edited, for all avatars that are drawn. The rendered ones carry their picture inside. */
export async function avatarSvgFile(a: AvatarMeta, o: TakeOptions, animated = false): Promise<string> { return renderAvatar(a, await drawing(a), { ...look(o), ...(await source(a, !animated)), animated, styles: true, uid: `${a.id}-` }); }
export async function avatarPicture(a: AvatarMeta, o: TakeOptions, type: 'png' | 'webp'): Promise<Blob> { return svgToBlob(await avatarSvgFile(a, o), o.size, o.size, `image/${type}`); }
const FPS = 12.5, FRAMES = Math.round(LOOP * FPS);
async function film(a: AvatarMeta, o: TakeOptions, each: (x: CanvasRenderingContext2D, c: HTMLCanvasElement, i: number) => Promise<void> | void, onProgress?: (p: number) => void, matte?: string) {
  const d = await drawing(a), s = await source(a, false), c = document.createElement('canvas'), px = o.size; c.width = c.height = px; const x = c.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < FRAMES; i++) {
    const url = URL.createObjectURL(new Blob([renderAvatar(a, d, { ...look(o), ...s, animated: true, styles: true, loop: true, at: i / FPS, uid: 'f' })], { type: 'image/svg+xml' })), img = new Image(); img.src = url; try { await img.decode(); } finally { URL.revokeObjectURL(url); }
    x.clearRect(0, 0, px, px); if (matte) { x.fillStyle = matte; x.fillRect(0, 0, px, px); } x.drawImage(img, 0, 0, px, px); await each(x, c, i); onProgress?.((i + 1) / FRAMES);
  }
}
/** A GIF has no soft edges, so without a background it stands on white. */
export async function avatarGif(a: AvatarMeta, o: TakeOptions, onProgress?: (p: number) => void): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc'), enc = GIFEncoder();
  await film(a, o, (x) => { const { data } = x.getImageData(0, 0, o.size, o.size), pal = quantize(data, 256); enc.writeFrame(applyPalette(data, pal), o.size, o.size, { palette: pal, delay: 1000 / FPS }); }, onProgress, o.background === 'none' || o.radius ? '#ffffff' : undefined);
  enc.finish(); return new Blob([enc.bytes() as BlobPart], { type: 'image/gif' });
}
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function chunk(type: string, data: Uint8Array): Uint8Array { const o = new Uint8Array(data.length + 12), v = new DataView(o.buffer); v.setUint32(0, data.length); for (let i = 0; i < 4; i++) o[4 + i] = type.charCodeAt(i); o.set(data, 8); let c = 0xffffffff; for (let i = 4; i < data.length + 8; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); v.setUint32(data.length + 8, (c ^ 0xffffffff) >>> 0); return o; }
/** An animated PNG: every color, soft edges and no background. The frames are ordinary PNG pictures behind each other. */
export async function avatarApng(a: AvatarMeta, o: TakeOptions, onProgress?: (p: number) => void): Promise<Blob> {
  const out: Uint8Array[] = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)]; let seq = 0;
  await film(a, o, async (_, c, i) => {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!b) throw new Error('This browser cannot write PNG pictures.'); const u = new Uint8Array(await b.arrayBuffer()), v = new DataView(u.buffer);
    const ctl = new Uint8Array(26), w = new DataView(ctl.buffer); w.setUint32(4, o.size); w.setUint32(8, o.size); w.setUint16(20, 1000 / FPS); w.setUint16(22, 1000); ctl[24] = 1;
    for (let p = 8; p < u.length;) { const n = v.getUint32(p), t = String.fromCharCode(...u.subarray(p + 4, p + 8)), data = u.subarray(p + 8, p + 8 + n); p += n + 12;
      if (t === 'IHDR' && !i) { out.push(chunk('IHDR', data)); const act = new Uint8Array(8); new DataView(act.buffer).setUint32(0, FRAMES); out.push(chunk('acTL', act)); }
      if (t === 'IDAT') { if (ctl[24]) { w.setUint32(0, seq++); out.push(chunk('fcTL', ctl)); ctl[24] = 0; } if (!i) out.push(chunk('IDAT', data)); else { const f = new Uint8Array(n + 4); new DataView(f.buffer).setUint32(0, seq++); f.set(data, 4); out.push(chunk('fdAT', f)); } } }
  }, onProgress);
  out.push(chunk('IEND', new Uint8Array(0))); return new Blob(out as BlobPart[], { type: 'image/png' });
}
export const componentName = (a: AvatarMeta) => `${a.name.replace(/[^A-Za-z0-9]/g, '')}Avatar`;
/** One file for React, with all six states and nothing to install. */
export async function avatarReact(a: AvatarMeta): Promise<string> {
  const d = await drawing(a), s = await source(a, false), n = componentName(a), all = STATES.map((state) => avatarParts(a, d, { ...s, state, animated: true, uid: 'UID-' })), j = JSON.stringify;
  return `'use client';
/* ${a.name}, from Gr8r Elements. ${a.note} */
import { useEffect, useId, useRef, type CSSProperties } from 'react';

export type AvatarState = ${STATES.map((x) => `'${x}'`).join(' | ')};
export interface ${n}Props {
  state?: AvatarState;
  /** Width and height in pixels. */ size?: number;
  background?: string;
  /** Rounding of the background, as in CSS. */ radius?: number | string;
  animated?: boolean;
  /** The head turns to the pointer. */ follow?: boolean;
  /** Leave it out when the name stands beside the picture. */ label?: string;
  className?: string;
  style?: CSSProperties;
}
const FACE: Record<AvatarState, string> = ${j(Object.fromEntries(all.map((p) => [p.state, p.face])), null, 2)};
const SIGN: Record<AvatarState, string> = ${j(Object.fromEntries(all.map((p) => [p.state, p.sign])), null, 2)};
const HEAD = ${j(all[0].head)};
const TAIL = ${j(all[0].tail)};
const CSS = ${j(AVATAR_CSS.replace(/</g, '&lt;'))};

export function ${n}({ state = 'idle', size = 96, background, radius = 0, animated = true, follow = false, label, className, style }: ${n}Props) {
  const ref = useRef<HTMLSpanElement>(null), id = useId().replace(/[^a-zA-Z0-9]/g, '');
  /* It rests while nobody can see it. */
  useEffect(() => { const e = ref.current; if (!e) return; const o = new IntersectionObserver(([x]) => e.firstElementChild?.classList.toggle('gv-paused', !x.isIntersecting)); o.observe(e); return () => o.disconnect(); }, [state, animated]);
  useEffect(() => {
    const e = ref.current; if (!e || !follow) return;
    const move = (m: PointerEvent) => { const r = e.getBoundingClientRect(), s = e.firstElementChild as SVGElement | null, c = (v: number) => Math.max(-1, Math.min(1, v)); s?.classList.add('gv-follow'); (s?.querySelector('.gv-turn') as SVGElement | null)?.style.setProperty('--f', String(c((m.clientX - r.left - r.width / 2) / 320))); (s?.querySelector('.gv-turn') as SVGElement | null)?.style.setProperty('--v', String(c((m.clientY - r.top - r.height / 2) / 320))); };
    addEventListener('pointermove', move); return () => removeEventListener('pointermove', move);
  }, [follow, state]);
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%" class="gv\${animated ? ' gv-a' : ''}" data-state="\${state}" style="${all[0].vars}" aria-hidden="true"><style>\${CSS}</style>\${HEAD}\${FACE[state]}\${TAIL}\${SIGN[state]}</svg>\`.replace(/UID-/g, id);
  return <span ref={ref} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className} style={{ display: 'inline-block', width: size, height: size, background, borderRadius: radius, ...style }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
`;
}
export { save };
