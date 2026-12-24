'use client';
import { useRef } from 'react';
import { random, seedOf, useCanvas, type Rgb } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

export type WeaveTone = 'dusk' | 'ember' | 'sea' | 'moss' | 'rose' | 'slate';
export type WeaveFlow = 'grass' | 'waves' | 'swirl' | 'rain' | 'dunes';
/** Four steps from the edge of the light to its middle, as names of colors in the theme. */
const RAMP: Record<WeaveTone, readonly string[]> = { dusk: ['aura-4', 'aura-6', 'aura-3', 'aura-2'], ember: ['aura-2', 'aura-1', 'aura-3', 'aura-2'], sea: ['aura-5', 'aura-5', 'aura-6', 'aura-4'], moss: ['aura-7', 'aura-7', 'aura-8', 'aura-2'], rose: ['aura-4', 'aura-3', 'aura-3', 'aura-2'], slate: ['line-strong', 'aura-5', 'line-strong', 'aura-4'] };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export interface WeaveProps {
  /** `dots`: fine dots that thin out to the top. `silk`: a soft cloth with folds, over the whole space. */ material?: 'dots' | 'silk';
  /** The same words always give the same picture. */ seed?: string;
  tone?: WeaveTone;
  flow?: WeaveFlow;
  /** It moves slowly. Without it one picture is drawn and nothing runs. */ moving?: boolean;
  /** How much of it is seen, from 0 to 1. */ strength?: number;
  className?: string;
}
const noiseTile = () => { const c = document.createElement('canvas'), n = 160, g = c.getContext('2d'); c.width = c.height = n; if (!g) return c; const img = g.createImageData(n, n), f = random(0.71); for (let i = 0; i < n * n; i++) { const x = f(); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = x > 0.5 ? 255 : 0; img.data[i * 4 + 3] = Math.abs(x - 0.5) * 62; } g.putImageData(img, 0, 0); return c; };
/** Folds are waves that bend each other. They are drawn small and enlarged, which makes them soft and costs little. */
function silk(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, off: number, v: Float32Array, ramp: Rgb[], dark: boolean, strength: number, c: HTMLCanvasElement, grain: HTMLCanvasElement) {
  const W = 72, H = Math.max(24, Math.round((72 * h) / w)), g = c.getContext('2d'); if (!g) return; c.width = W; c.height = H;
  const img = g.createImageData(W, H), d = img.data, T = t * 0.16, turn = off * 0.9, cx = Math.cos(turn), sx = Math.sin(turn), paper = dark ? 17 : 250;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x / W) * 2.1, Y = (y / W) * 2.1, u = X * cx + Y * sx, z = Y * cx - X * sx, b1 = Math.sin(z * 1.7 + off + T) * 0.62 + Math.sin(u * 1.1 - T * 0.7 + off * 2) * 0.5, b2 = Math.sin((u + b1) * 2.3 + z * 0.9 + off), f = Math.sin((u * 1.25 + b1 * 1.15 + b2 * 0.32) * 3.1 + T), crest = Math.max(0, f) ** 3, deep = Math.max(0, -f) ** 1.6;
    const m = Math.min(2.999, Math.max(0, (0.5 + 0.5 * Math.sin(u * 1.3 + b2 * 0.9 + off * 3 + T * 0.5)) * 3)), j = Math.floor(m), q = m - j, A = ramp[j], B = ramp[j + 1], i = (x + y * W) * 4, mix = (dark ? 0.34 + crest * 0.42 : 0.62 + deep * 0.3 - crest * 0.42) * strength;
    for (let k = 0; k < 3; k++) { const col = A[k] * (1 - q) + B[k] * q, lit = dark ? col * (1 - deep * 0.55) : col * (1 - deep * 0.16) + (255 - col) * crest * 0.5; d[i + k] = paper * (1 - mix) + lit * mix; }
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0.5, 0.5, W - 1, H - 1, 0, 0, w, h);
  const p = ctx.createPattern(grain, 'repeat'); if (p) { ctx.globalAlpha = dark ? 0.5 : 0.42; ctx.fillStyle = p; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
}
/** A woven ground of fine dots, bright at the bottom and gone at the top. For the space behind a card. */
export function Weave({ material = 'dots', seed = 'gr8r', tone = 'dusk', flow = 'grass', moving = false, strength = 1, className }: WeaveProps) {
  const table = useRef<{ s: string; v: Float32Array } | null>(null), small = useRef<HTMLCanvasElement | null>(null);
  if (table.current?.s !== seed) { const f = random(seedOf(seed)); table.current = { s: seed, v: Float32Array.from({ length: 4096 }, f) }; }
  const grain = useRef<HTMLCanvasElement | null>(null);
  const ref = useCanvas(({ ctx, w, h, t, color }) => {
    const v = table.current!.v, off = seedOf(seed) * 40, step = w > 900 ? 3 : 2, W = Math.ceil(w / step), H = Math.ceil(h / step), c = (small.current ??= document.createElement('canvas')), g = c.getContext('2d');
    if (!g || W < 2 || H < 2) return;
    if (material === 'silk') { silk(ctx, w, h, t, off, v, RAMP[tone].map(color), color('bg')[0] < 90, strength, c, (grain.current ??= noiseTile())); return; }
    c.width = W; c.height = H;
    const at = (x: number, y: number) => v[((x & 63) + (y & 63) * 64)], noise = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - q) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * q; };
    const ramp = RAMP[tone].map(color), img = g.createImageData(W, H), d = img.data, T = t * 0.09, k = 460 / Math.max(260, Math.min(760, w));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const nx = (x * step) / 100 * k, ny = (y * step) / 100 * k, fall = y / H;
      /* Strokes are noise that is drawn out along the direction of the flow. */
      let a: number, b: number;
      if (flow === 'grass') { a = nx * 5.6 + ny * 3.4; b = (ny - nx * 0.55) * 0.55 + T; }
      else if (flow === 'waves') { const q = ny + 0.34 * Math.sin(nx * 1.5 + off + T * 2) + 0.16 * Math.sin(nx * 3.1 - T * 3); a = q * 7.5; b = nx * 0.5 + T; }
      else if (flow === 'swirl') { const dx = nx - (W * step * k) / 200, dy = ny - (H * step * k) / 150; a = Math.hypot(dx, dy * 1.25) * 6.4; b = Math.cos(Math.atan2(dy, dx) - 0.8) * 1.7 + T * 1.6; }
      else if (flow === 'rain') { a = nx * 9; b = ny * 0.62 - T * 2; }
      else { a = (ny - 0.16 * Math.sin(nx * 2.2 + off)) * 5; b = nx * 1.1 + noise(nx, ny) + T; }
      const s = noise(a + off, b + off) * 0.66 + noise(a * 2.3 + 9 + off, b * 1.6) * 0.34, soft = noise(nx * 0.75 + off, ny * 0.6 + T + off), edge = fall * 1.2 - 0.6 + (soft - 0.5) * 0.62;
      let e = edge + (s - 0.42) * 0.74;
      const cut = (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16;
      if (e * 2.6 < cut) continue;
      e = Math.min(0.999, Math.max(0, e * 0.92 + (soft - 0.5) * 0.42)) * 3.6 + (cut - 0.5) * 0.7;
      const j = Math.max(0, Math.min(3, Math.floor(e))), c1 = ramp[j] as Rgb, i = (x + y * W) * 4, shade = 0.86 + s * 0.24;
      d[i] = c1[0] * shade; d[i + 1] = c1[1] * shade; d[i + 2] = c1[2] * shade; d[i + 3] = Math.min(255, (70 + 185 * Math.min(1, edge * 1.4 + 0.18)) * strength);
    }
    g.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, 0, 0, W * step, H * step);
  }, { fps: 14, once: !moving });
  return <canvas ref={ref} aria-hidden className={cn('pointer-events-none absolute inset-0 size-full', className)} />;
}
