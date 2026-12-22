'use client';
import { zipSync, strToU8 } from 'fflate';
import { FORMAT_INFO, generate, MOTION_MAP, partsOf, buildLayers, poseAt, renderIcon, toSprite, type Format, type Glyph, type Motion, type RenderOptions } from '@lumora/core';
import { api, fail, toast, track, type Ref } from '@/lib/client/app';
import { sound } from '@/lib/audio/manager';
export type BatchFormat = 'svg' | 'svg-min' | 'png' | 'webp' | 'jsx' | 'tsx' | 'vue' | 'svelte' | 'symbol' | 'animated-svg';
const refs = (g: Glyph[]): Ref[] => g.map((x) => ({ kind: 'icon', id: x.id }));
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';
/** Give monochrome icons a real color before they leave the page, since a bitmap has no currentColor. */
const solid = (o: RenderOptions): RenderOptions => ({ ...o, color: o.color || undefined });
const inkless = (svg: string) => svg.replace(/currentColor/g, '#171717');
export async function svgToBlob(svg: string, w: number, h: number, type: 'image/png' | 'image/webp', background?: string): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image(); img.width = w; img.height = h; img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; if (background) { x.fillStyle = background; x.fillRect(0, 0, w, h); } x.drawImage(img, 0, 0, w, h);
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, type, 0.95)); if (!b || b.type !== type) throw new Error(`This browser cannot encode ${type.split('/')[1].toUpperCase()}.`); return b;
  } finally { URL.revokeObjectURL(url); }
}
export const iconBitmap = (g: Glyph, o: RenderOptions, scale: number, type: 'png' | 'webp') => { const px = Math.round((o.size ?? 24) * scale); return svgToBlob(inkless(renderIcon(g, { ...solid(o), size: px, motion: null })), px, px, `image/${type}`); };
export function save(data: Blob | string, name: string, type = 'text/plain') { const a = document.createElement('a'), url = URL.createObjectURL(typeof data === 'string' ? new Blob([data], { type }) : data); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
/** Writes text, and SVG as image/svg+xml where the browser allows it. Falls back to a hidden textarea. */
export async function writeClipboard(text: string, svg = false) {
  try {
    if (svg && typeof ClipboardItem !== 'undefined' && ClipboardItem.supports?.('image/svg+xml')) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'image/svg+xml': new Blob([text], { type: 'image/svg+xml' }) })]); return; }
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove();
    if (!ok) throw new Error('The browser blocked clipboard access. Use Download instead.');
  }
}
export async function copyText(text: string, label = 'Copied') { try { await writeClipboard(text, /^\s*<svg/.test(text)); sound.play('copy'); toast(label); return true; } catch (e) { fail(e); return false; } }
export const code = (g: Glyph, f: Format, o: RenderOptions) => generate(g, f, { ...o, motion: FORMAT_INFO[f].animated ? (o.motion ?? MOTION_MAP.get(g.anim)) : null });
export async function copyIcon(g: Glyph, f: Format, o: RenderOptions) { if (await copyText(code(g, f, o), `${g.name} copied as ${FORMAT_INFO[f].name}`)) track('copy', refs([g]), f); }
export async function copyMany(list: Glyph[], o: RenderOptions) { if (await copyText(toSprite(list.map((g) => ({ id: g.id, svg: renderIcon(g, { ...o, uid: `lm-${g.id}` }) }))), `${list.length} icons copied as one SVG sprite`)) track('copy', refs(list), 'symbol'); }
export async function downloadIcon(g: Glyph, f: Format | 'png' | 'webp', o: RenderOptions, scale = 1) {
  try {
    if (f === 'png' || f === 'webp') save(await iconBitmap(g, o, scale, f), `${g.id}${scale > 1 ? `@${scale}x` : ''}.${f}`);
    else save(f.includes('svg') ? inkSafe(code(g, f, o)) : code(g, f, o), `${g.id}.${FORMAT_INFO[f].ext}`, f.includes('svg') ? 'image/svg+xml' : 'text/plain');
    sound.play('download'); toast(`${g.name} downloaded`); track('download', refs([g]), f);
  } catch (e) { fail(e); }
}
const inkSafe = (s: string) => s;
export async function exportBatch(list: Glyph[], f: BatchFormat, o: RenderOptions, scale = 1, name = 'lumora-icons', per?: (g: Glyph) => RenderOptions, onProgress?: (n: number) => void): Promise<boolean> {
  try {
    await api('exports/grant', 'POST', { count: list.length });
    const files: Record<string, Uint8Array> = {};
    if (f === 'symbol') files['sprite.svg'] = strToU8(toSprite(list.map((g) => ({ id: g.id, svg: renderIcon(g, { ...o, ...per?.(g), uid: `lm-${g.id}` }) }))));
    else for (let i = 0; i < list.length; i++) {
      const g = list[i], opt = { ...o, ...per?.(g) }, bitmap = f === 'png' || f === 'webp';
      files[`${slug(g.category)}/${g.id}${bitmap && scale > 1 ? `@${scale}x` : ''}.${bitmap ? f : FORMAT_INFO[f].ext}`] = bitmap ? new Uint8Array(await (await iconBitmap(g, opt, scale, f)).arrayBuffer()) : strToU8(code(g, f, opt));
      if (i % 20 === 19) { onProgress?.(i + 1); await new Promise((r) => setTimeout(r)); }
    }
    if (f === 'jsx' || f === 'tsx') files[`index.${f === 'tsx' ? 'ts' : 'js'}`] = strToU8(list.map((g) => `export * from './${slug(g.category)}/${g.id}';`).join('\n') + '\n');
    save(new Blob([zipSync(files, { level: 6 }) as BlobPart], { type: 'application/zip' }), `${slug(name)}-${f}.zip`);
    sound.play('export'); toast(`${list.length} icons exported`); track('download', refs(list), f); return true;
  } catch (e) { fail(e); return false; }
}
/** Encode a GIF by sampling the same motion model that drives the CSS export. */
export async function gif(g: Glyph, mo: Motion, o: RenderOptions, px: number, background: string, onProgress?: (p: number) => void): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc'), enc = GIFEncoder(), fps = 25, total = mo.delay + mo.duration, frames = Math.max(2, Math.min(150, Math.round((total / 1000) * fps)));
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d', { willReadFrequently: true })!;
  const seq = Array.from({ length: frames }, (_, i) => Math.max(0, ((i / (frames - 1)) * total - mo.delay) / mo.duration)), all = mo.direction === 'alternate' ? [...seq, ...[...seq].reverse()] : seq;
  for (let i = 0; i < all.length; i++) {
    const url = URL.createObjectURL(new Blob([inkless(renderIcon(g, { ...o, size: px, motion: mo, time: all[i] }))], { type: 'image/svg+xml' })), img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url);
    x.fillStyle = background; x.fillRect(0, 0, px, px); x.drawImage(img, 0, 0, px, px);
    const { data } = x.getImageData(0, 0, px, px), pal = quantize(data, 256); enc.writeFrame(applyPalette(data, pal), px, px, { palette: pal, delay: 1000 / fps }); onProgress?.((i + 1) / all.length);
  }
  enc.finish(); return new Blob([enc.bytes() as BlobPart], { type: 'image/gif' });
}
export { partsOf, buildLayers, poseAt };
