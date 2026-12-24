import { useEffect, useRef, type RefObject } from 'react';

export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */ w: number;
  h: number;
  /** Seconds since it began. It stands still while the drawing is paused or away. */ t: number;
  /** Seconds since the last frame. */ dt: number;
  /** Reads a color of the theme, for example `ink` or `aura-1`, as red, green and blue. */ color: (name: string) => Rgb;
  /** The font of the canvas element, to put behind a size. */ font: string;
  /** The visitor asks for less motion: draw the end of every movement. */ still: boolean;
}
export type Rgb = readonly [number, number, number];
export const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const parse = (v: string): Rgb => {
  const h = v.trim();
  if (/^#[0-9a-f]{6}/i.test(h)) return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;
  if (/^#[0-9a-f]{3}$/i.test(h)) return [1, 2, 3].map((i) => parseInt(h[i] + h[i], 16)) as unknown as Rgb;
  const n = h.match(/[\d.]+/g);
  return n && n.length >= 3 ? [+n[0], +n[1], +n[2]] : [128, 128, 128];
};
/** Runs a drawing on a canvas. It is sharp on every screen, follows the theme, rests while nobody can see it, and shows one finished picture to people who ask for less motion. */
export function useCanvas(draw: (f: Frame) => void, { fps = 60, once = false }: { fps?: number; /** Draws again only when the size or the theme changes. */ once?: boolean } = {}): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement>(null),
    clock = useRef(0),
    latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const c = ref.current,
      ctx = c?.getContext?.('2d');
    if (!c || !ctx) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, seen = true, last = 0, t = clock.current, w = 0, h = 0, font = '', cache = new Map<string, Rgb>();
    const color = (n: string) => {
        let v = cache.get(n);
        if (!v) cache.set(n, (v = parse(n === 'current' ? getComputedStyle(c).color : getComputedStyle(c).getPropertyValue(`--g-${n}`))));
        return v;
      },
      still = () => calm.matches || !!c.closest('.still'),
      paint = (dt: number) => {
        if (!w || !h) return;
        ctx.clearRect(0, 0, w, h);
        latest.current({ ctx, w, h, t, dt, color, font: (font ||= getComputedStyle(c).fontFamily), still: still() });
      },
      fit = () => {
        const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
        /* A preview may be shown smaller. The size before that is the one that counts. */
        w = c.offsetWidth || r.width; h = c.offsetHeight || r.height;
        c.width = Math.round(w * d); c.height = Math.round(h * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        paint(0);
      },
      tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (!seen || document.hidden || now - last < 1000 / fps - 2) return;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        if (still()) return;
        if (c.closest('.paused')) return;
        clock.current = t += dt;
        paint(dt);
      };
    fit();
    const size = new ResizeObserver(fit), view = new IntersectionObserver(([x]) => { seen = x.isIntersecting; }),
      theme = new MutationObserver(() => { cache = new Map(); paint(0); });
    size.observe(c); view.observe(c);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-g-style'] });
    const change = () => paint(0);
    calm.addEventListener('change', change);
    if (!once) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); theme.disconnect(); calm.removeEventListener('change', change); };
  }, [fps, once]);
  return ref;
}
/** The same number for the same words, between 0 and 1. */
export const seedOf = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 100000) / 100000; };
/** Repeatable random numbers. */
export const random = (seed: number) => { let a = Math.floor(seed * 4294967295) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
