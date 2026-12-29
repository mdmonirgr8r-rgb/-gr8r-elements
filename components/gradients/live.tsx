'use client';
import { useEffect, useRef, useState } from 'react';
import type { Gradient, Look } from '@/lib/gradients';
import { Painter } from '@/lib/gradients/draw';
interface View { g: Gradient; ctx: CanvasRenderingContext2D; first: () => void; drawn: boolean; hot: boolean }
export const TILE = [480, 300] as const;
/** All cards on the page share one drawing surface. If the device falls behind, fewer of them move at once, and the one under the pointer always does. */
const hub = { views: new Set<View>(), painter: null as Painter | null, dead: false, frame: 0, last: 0, slow: 0, cap: 24, turn: 0, hold: false };
function tick(ms: number) {
  hub.frame = 0; if (!hub.views.size || hub.hold || hub.dead) return; hub.frame = requestAnimationFrame(tick); const gap = ms - hub.last; if (gap < 30) return; hub.last = ms;
  if (gap < 400) { hub.slow = hub.slow * 0.9 + gap * 0.1; if (hub.slow > 52 && hub.cap > 2) { hub.cap = Math.ceil(hub.cap / 2); hub.slow = 34; } }
  try {
    if (hub.painter?.lost) hub.painter = null; hub.painter ??= new Painter(); const all = [...hub.views], hot = all.filter((v) => v.hot), rest = all.filter((v) => !v.hot), n = Math.min(rest.length, Math.max(0, hub.cap - hot.length));
    for (const v of [...hot, ...Array.from({ length: n }, (_, i) => rest[(hub.turn + i) % rest.length])]) { hub.painter.draw(v.g.set, v.g.look, TILE[0], TILE[1], ms / 1000 / v.g.look.time + 0.1); v.ctx.drawImage(hub.painter.canvas, 0, 0); if (!v.drawn) { v.drawn = true; v.first(); } }
    if (n < rest.length) hub.turn += n;
  } catch { hub.dead = true; }
}
const wake = () => { if (!hub.frame) hub.frame = requestAnimationFrame(tick); };
export const holdCards = (on: boolean) => { hub.hold = on; if (!on) wake(); };
/** A card: the still picture first, and the moving one over it as soon as it comes near the screen. */
export function LiveTile({ g, moving, hot, eager }: { g: Gradient; moving: boolean; hot: boolean; eager?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), view = useRef<View | null>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const c = ref.current; if (!c || !moving || (matchMedia('(prefers-reduced-motion: reduce)').matches && !hot)) return; const ctx = c.getContext('2d', { alpha: false }); if (!ctx) return;
    const v: View = { g, ctx, drawn: false, hot, first: () => setOn(true) }; view.current = v; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { hub.views.add(v); wake(); } else hub.views.delete(v); }, { rootMargin: '80px' }); o.observe(c);
    return () => { o.disconnect(); hub.views.delete(v); view.current = null; setOn(false); };
  }, [g, moving]); // eslint-disable-line
  useEffect(() => { if (view.current) view.current.hot = hot; }, [hot]);
  return <><img src={`/gradients/${g.id}.webp`} alt="" width={640} height={400} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 size-full object-cover" /><canvas ref={ref} width={TILE[0]} height={TILE[1]} aria-hidden className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${on ? '' : 'opacity-0'}`} /></>; // eslint-disable-line
}
/** The large preview has a surface of its own and follows every change at once. */
export function LiveStage({ g, look, moving, onFail }: { g: Gradient; look: Look; moving: boolean; onFail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), now = useRef({ g, look, moving, dirty: true }), phase = useRef(0.1);
  useEffect(() => { now.current = { g, look, moving, dirty: true }; }, [g, look, moving]);
  useEffect(() => {
    const c = ref.current!; let p: Painter, f = 0, last = performance.now(), k = 1.5, slow = 16; try { p = new Painter(c); } catch { onFail(); return; }
    const loop = (ms: number) => {
      f = requestAnimationFrame(loop); const s = now.current, d = Math.min(100, ms - last); last = ms; if (s.moving) phase.current = (phase.current + d / 1000 / s.look.time) % 1; const w = Math.round(c.clientWidth * Math.min(k, devicePixelRatio || 1)), h = Math.round(c.clientHeight * Math.min(k, devicePixelRatio || 1));
      if (!w || !h || p.lost || (!s.moving && !s.dirty && c.width === w && c.height === h)) return; s.dirty = false; slow = slow * 0.93 + d * 0.07; if (slow > 45 && k > 0.5) { k *= 0.75; slow = 20; }
      try { p.draw(s.g.set, s.look, w, h, phase.current); } catch { cancelAnimationFrame(f); onFail(); }
    };
    f = requestAnimationFrame(loop); return () => { cancelAnimationFrame(f); };
  }, []); // eslint-disable-line
  return <canvas ref={ref} data-live aria-hidden className="block size-full" />;
}
