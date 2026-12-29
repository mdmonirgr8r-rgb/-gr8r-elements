'use client';
import type { Gradient, Look } from './data';
import { Painter } from './draw';
export const SIZES = [['1920x1080', 'HD, 1920 × 1080'], ['2560x1440', 'QHD, 2560 × 1440'], ['3840x2160', '4K, 3840 × 2160'], ['1080x1080', 'Square, 1080 × 1080'], ['1080x1350', 'Post, 1080 × 1350'], ['1080x1920', 'Story, 1080 × 1920'], ['1290x2796', 'Phone, 1290 × 2796'], ['1200x630', 'Link preview, 1200 × 630']] as const;
export type Size = (typeof SIZES)[number][0];
export const sizeOf = (s: Size) => s.split('x').map(Number) as [number, number];
async function using<T>(f: (p: Painter) => Promise<T>): Promise<T> { const p = new Painter(); try { return await f(p); } finally { p.free(); } }
const blob = (c: HTMLCanvasElement, type: string) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b && b.type === type ? ok(b) : no(new Error('This browser cannot write that picture. Try PNG.'))), type, 0.95));
const paint = (p: Painter, g: Gradient, l: Look, w: number, h: number, at: number) => { if (Math.max(w, h) > p.max) throw new Error(`This device draws pictures up to ${p.max} pixels. Choose a smaller size.`); p.draw(g.set, l, w, h, at); };
export const gradientPicture = (g: Gradient, l: Look, w: number, h: number, type: 'png' | 'webp', at = 0.1) => using(async (p) => { paint(p, g, l, w, h, at); return blob(p.canvas, `image/${type}`); });
export const gradientPictures = (list: readonly Gradient[], w: number, h: number, each: (g: Gradient, b: Blob) => Promise<void>) => using(async (p) => { for (const g of list) { paint(p, g, g.look, w, h, 0.1); await each(g, await blob(p.canvas, 'image/png')); } });
/** The last frame leads into the first one, so the film repeats without a cut. H.264 where the browser has it, or else WebM. */
export const gradientFilm = (g: Gradient, l: Look, w: number, h: number, onProgress?: (v: number) => void) => using(async (p) => {
  if (typeof VideoEncoder === 'undefined') throw new Error('This browser cannot write video. Try the newest Chrome, Edge or Safari.');
  const m = await import('mediabunny'), k = Math.min(1, 1920 / Math.max(w, h)), W = Math.round((w * k) / 2) * 2, H = Math.round((h * k) / 2) * 2, fps = 30, n = Math.round(l.time * fps), rate = Math.round(W * H * fps * 0.14);
  const codec = await m.getFirstEncodableVideoCodec(['avc', 'vp9', 'vp8'], { width: W, height: H, bitrate: rate }); if (!codec) throw new Error('This browser cannot write a video of that size. Choose a smaller one.');
  const mp4 = codec === 'avc', target = new m.BufferTarget(), out = new m.Output({ format: mp4 ? new m.Mp4OutputFormat({ fastStart: 'in-memory' }) : new m.WebMOutputFormat(), target }); paint(p, g, l, W, H, 0);
  const src = new m.CanvasSource(p.canvas, { codec, bitrate: rate }); out.addVideoTrack(src, { frameRate: fps }); await out.start();
  for (let i = 0; i < n; i++) { p.draw(g.set, l, W, H, i / n); await src.add(i / fps, 1 / fps); onProgress?.((i + 1) / n); }
  await out.finalize(); return { ext: mp4 ? 'mp4' : 'webm', file: new Blob([target.buffer!], { type: mp4 ? 'video/mp4' : 'video/webm' }) };
});
/** Small and short, for places that take nothing else. Grain would only make it heavy. */
export const gradientGif = (g: Gradient, l: Look, w: number, h: number, onProgress?: (v: number) => void) => using(async (p) => {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc'), k = 480 / Math.max(w, h), W = Math.round(w * k), H = Math.round(h * k), n = Math.round(Math.min(8, l.time) * 12.5), enc = GIFEncoder(), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < n; i++) { p.draw(g.set, { ...l, grain: 0 }, W, H, i / n); x.drawImage(p.canvas, 0, 0); const { data } = x.getImageData(0, 0, W, H), pal = quantize(data, 256); enc.writeFrame(applyPalette(data, pal), W, H, { palette: pal, delay: 80 }); onProgress?.((i + 1) / n); if (i % 4 === 3) await new Promise((r) => setTimeout(r)); }
  enc.finish(); return new Blob([enc.bytes() as BlobPart], { type: 'image/gif' });
});
