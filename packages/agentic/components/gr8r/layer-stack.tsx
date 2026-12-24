'use client';
import { useRef, useState } from 'react';
import { random, rgba, useCanvas, type Frame, type Rgb } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

export type LayerArt = 'pile' | 'sieve' | 'weave' | 'page';
export interface Layer { id: string; title: string; text: string; /** A number to remember, for example "214 files". */ figure?: string; art: LayerArt }
export interface LayerStackProps { title: string; /** The lowest first. */ layers: readonly Layer[]; defaultSelected?: string; className?: string }
const COLOR = ['data-3', 'data-4', 'data-6', 'data-1'];
/** How a system works, taken apart into sheets. Things rise from the lowest sheet to the highest and become less and clearer. */
export function LayerStack({ title, layers, defaultSelected, className }: LayerStackProps) {
  const [sel, setSel] = useState(defaultSelected ?? layers[0]?.id), [over, setOver] = useState<string>(), at = Math.max(0, layers.findIndex((l) => l.id === (over ?? sel))), lift = useRef<number[]>([]), dust = useRef<number[]>([]); if (!dust.current.length) dust.current = Array.from({ length: 600 }, random(0.61));
  const draw = ({ ctx, w, h, t, dt, color, still }: Frame) => {
    const n = layers.length, S = Math.min(w * 0.4, h * 0.42), cx = w / 2, gap = (h - S * 1.16 - 14) / Math.max(1, n - 1), base = (i: number) => h - S * 0.58 - 6 - i * gap, d = dust.current, ink = color('ink');
    /* Two axes of the sheet, seen from above and from the side. */
    const P = (i: number, u: number, v: number, z = 0) => [cx + (u - v) * S * 0.98, base(i) + (u + v - 1) * S * 0.56 - z - (lift.current[i] ?? 0) * 7] as const, poly = (i: number, q: readonly (readonly [number, number])[]) => { ctx.beginPath(); q.forEach(([u, v], k) => { const [x, y] = P(i, u, v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
    layers.forEach((l, i) => {
      lift.current[i] = (lift.current[i] ?? 0) + ((i === at ? 1 : 0) - (lift.current[i] ?? 0)) * (still ? 1 : Math.min(1, dt * 9)); const on = lift.current[i], c: Rgb = color(COLOR[i % 4]);
      poly(i, [[0, 0], [1, 0], [1, 1], [0, 1]]); ctx.fillStyle = rgba(color('surface'), 0.9); ctx.fill(); ctx.fillStyle = rgba(c, 0.06 + on * 0.12); ctx.fill(); ctx.strokeStyle = on > 0.4 ? rgba(c, 1) : rgba(color('line-strong'), 1); ctx.lineWidth = 1 + on * 0.6; ctx.stroke();
      const a = 0.4 + on * 0.6;
      if (l.art === 'pile') for (let k = 0; k < 26; k++) { const u = 0.08 + d[k] * 0.78, v = 0.08 + d[k + 30] * 0.78, s = 0.07 + d[k + 60] * 0.05; poly(i, [[u, v], [u + s, v], [u + s, v + s * 1.3], [u, v + s * 1.3]]); ctx.fillStyle = rgba(k % 3 ? c : ink, a * (k % 3 ? 0.55 : 0.28)); ctx.fill(); }
      if (l.art === 'sieve') for (let u = 1; u < 10; u++) for (let v = 1; v < 10; v++) { const [x, y] = P(i, u / 10, v / 10), open = d[u * 11 + v] > 0.72; ctx.beginPath(); ctx.ellipse(x, y, S * 0.026, S * 0.015, 0, 0, 7); if (open) { ctx.fillStyle = rgba(c, a); ctx.fill(); } else { ctx.strokeStyle = rgba(c, a * 0.75); ctx.lineWidth = 1; ctx.stroke(); } }
      if (l.art === 'weave') for (let k = 1; k < 9; k++) for (const turn of [0, 1]) { ctx.beginPath(); for (let q = 0.06; q <= 0.941; q += 0.04) { const o = k / 9 + Math.sin(q * 9 + k * 1.4 + (still ? 0 : t * 0.5)) * 0.018, [x, y] = turn ? P(i, o, q) : P(i, q, o); q < 0.07 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = rgba(c, a * (turn ? 0.85 : 0.4)); ctx.lineWidth = 1.2; ctx.stroke(); }
      if (l.art === 'page') [[0.12, 0.45], [0.26, 0.86], [0.36, 0.8], [0.46, 0.88], [0.56, 0.6], [0.74, 0.82], [0.84, 0.7]].forEach(([v, to], k) => { poly(i, [[0.12, v], [to, v], [to, v + (k ? 0.035 : 0.06)], [0.12, v + (k ? 0.035 : 0.06)]]); ctx.fillStyle = rgba(k ? ink : c, a * (k ? 0.45 : 1)); ctx.fill(); });
      /* What gets through rises to the next sheet. Fewer get through each time. */
      if (i < n - 1) { const many = Math.round(26 / (i + 1) ** 1.3); for (let k = 0; k < many; k++) { const q = still ? d[k + 90] : (t * (0.13 + d[k + 120] * 0.1) + d[k + 90]) % 1, u = 0.15 + d[k + i * 40 + 150] * 0.7, v = 0.15 + d[k + i * 40 + 180] * 0.7, [x, y] = P(i, u, v), y1 = P(i + 1, u, v)[1], Y = y + (y1 - y) * q; if (q < 0.03) continue; ctx.fillStyle = rgba(color(COLOR[(i + (q > 0.5 ? 1 : 0)) % 4]), Math.sin(q * 3.1416) * 0.9); ctx.beginPath(); ctx.arc(x, Y, 1.7, 0, 7); ctx.fill(); } }
    });
  };
  const ref = useCanvas(draw, { fps: 40 }), pick = (e: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(), q = 1 - (e.clientY - r.top) / r.height; return layers[Math.max(0, Math.min(layers.length - 1, Math.floor(q * layers.length)))]?.id; };
  return (
    <section aria-label={title} className={cn('g-plate @container min-w-0 p-5 text-g-ink', className)}>
      <h3 className="text-g-label">{title}</h3>
      <div className="mt-3 grid items-center gap-x-6 gap-y-4 @lg:grid-cols-2">
        <canvas ref={ref} aria-hidden className="h-80 w-full cursor-pointer" onPointerMove={(e) => setOver(pick(e))} onPointerLeave={() => setOver(undefined)} onClick={(e) => setSel(pick(e) ?? sel)} />
        <ol className="flex flex-col-reverse gap-1">{layers.map((l, i) => { const on = i === at; return <li key={l.id}><button type="button" aria-expanded={sel === l.id} onPointerEnter={() => setOver(l.id)} onPointerLeave={() => setOver(undefined)} onClick={() => setSel(l.id)} className={cn('w-full cursor-pointer rounded-g-md px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-g-focus', on && 'bg-g-raised')}><span className="flex items-baseline gap-2.5"><span className={cn('min-w-0 flex-1 text-g-body-sm transition-colors', on ? 'font-medium' : 'text-g-muted')}>{l.title}</span>{l.figure && <span className="shrink-0 text-g-caption text-g-muted tabular-nums">{l.figure}</span>}</span><span className={cn('grid transition-[grid-template-rows] duration-(--g-duration-base) ease-g-out motion-reduce:transition-none', sel === l.id ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}><span className="overflow-hidden text-g-caption text-g-muted"><span className="block pt-1">{l.text}</span></span></span></button></li>; })}</ol>
      </div>
    </section>
  );
}
