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
  /** The same words always give the same picture. */ seed?: string;
  tone?: WeaveTone;
  flow?: WeaveFlow;
  /** It moves slowly. Without it one picture is drawn and nothing runs. */ moving?: boolean;
  /** How much of it is seen, from 0 to 1. */ strength?: number;
  className?: string;
}
/** A woven ground of fine dots, bright at the bottom and gone at the top. For the space behind a card. */
export function Weave({ seed = 'gr8r', tone = 'dusk', flow = 'grass', moving = false, strength = 1, className }: WeaveProps) {
  const table = useRef<{ s: string; v: Float32Array } | null>(null), small = useRef<HTMLCanvasElement | null>(null);
  if (table.current?.s !== seed) { const f = random(seedOf(seed)); table.current = { s: seed, v: Float32Array.from({ length: 4096 }, f) }; }
  const ref = useCanvas(({ ctx, w, h, t, color }) => {
    const v = table.current!.v, off = seedOf(seed) * 40, step = w > 900 ? 3 : 2, W = Math.ceil(w / step), H = Math.ceil(h / step), c = (small.current ??= document.createElement('canvas')), g = c.getContext('2d');
    if (!g || W < 2 || H < 2) return;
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
