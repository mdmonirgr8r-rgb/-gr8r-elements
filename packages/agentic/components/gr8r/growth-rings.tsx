'use client';
import { useRef, useState } from 'react';
import { ease, random, rgba, seedOf, useCanvas } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

export interface GrowthRing { id: string; /** The time it stands for, for example a month. */ label: string; /** How much was done. It decides how wide the ring is. */ value: number; /** Something to remember. The ring gets a color and a place in the list. */ event?: { title: string; text: string } }
export interface GrowthRingsProps { title: string; /** What the numbers count, for example "reports". */ unit: string; /** The oldest first. It becomes the heart. */ rings: readonly GrowthRing[]; defaultSelected?: string; className?: string }
const TONE = ['data-2', 'data-1', 'data-3', 'data-6', 'data-5'] as const, DOT = ['bg-g-data-2', 'bg-g-data-1', 'bg-g-data-3', 'bg-g-data-6', 'bg-g-data-5'];
/** The work of an agent as the rings of a tree: a wide ring for a full month, and a color for what should not be forgotten. */
export function GrowthRings({ title, unit, rings, defaultSelected, className }: GrowthRingsProps) {
  const events = rings.filter((r) => r.event), [sel, setSel] = useState(defaultSelected ?? events.at(-1)?.id ?? rings.at(-1)?.id), [over, setOver] = useState<string>(), at = over ?? sel, now = rings.find((r) => r.id === at), glow = useRef<Record<string, number>>({}), edges = useRef<number[]>([]), sum = rings.reduce((n, r) => n + r.value, 0);
  /* The bark is never a circle. Every ring keeps the form of the one inside it. */
  const wood = useRef<number[]>([]); if (!wood.current.length) { const f = random(seedOf(title)); wood.current = Array.from({ length: 8 }, () => f() * 6.283); }
  const bend = (a: number, q: number) => 1 + (0.045 * Math.sin(a * 2 + wood.current[0]) + 0.03 * Math.sin(a * 3 + wood.current[1]) + 0.014 * Math.sin(a * 7 + wood.current[2])) * (0.4 + q * 0.9);
  const ref = useCanvas(({ ctx, w, h, t, dt, color, still }) => {
    const R = (Math.min(w, h) / 2 - 4) / 1.1, cx = w / 2, cy = h / 2, total = rings.reduce((n, r) => n + 0.35 * (sum / rings.length) + r.value, 0), grown = still ? 1 : ease(t / 1.8), ink = color('ink'); let acc = 0.06; edges.current = [];
    const path = (r: number, q: number) => { ctx.beginPath(); for (let k = 0; k <= 96; k++) { const a = (k / 96) * 6.2832, d = r * bend(a, q); k ? ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } };
    rings.forEach((r) => {
      const width = ((r.value + 0.35 * (sum / rings.length)) / total) * 0.94, a = acc, b = acc + width; acc = b; edges.current.push(b); if (a > grown) return;
      const k = events.indexOf(r), end = Math.min(b, grown), c = k >= 0 ? color(TONE[k % 5]) : ink, target = at === r.id ? 1 : 0, g = (glow.current[r.id] = (glow.current[r.id] ?? target) + (target - (glow.current[r.id] ?? target)) * (still ? 1 : Math.min(1, dt * 10)));
      const lines = Math.max(2, Math.round((width * R) / 3.6));
      if (k >= 0 || g > 0.02) { path(((a + end) / 2) * R, (a + b) / 2); ctx.strokeStyle = rgba(c, (k >= 0 ? 0.16 : 0) + g * 0.26); ctx.lineWidth = Math.max(0.5, (end - a) * R); ctx.stroke(); }
      for (let n = 0; n < lines; n++) { const q = a + ((n + 0.5) / lines) * width; if (q > grown) break; path(q * R, q); ctx.strokeStyle = rgba(c, (k >= 0 ? 0.75 : 0.16 + 0.22 * (n / lines)) + g * 0.25); ctx.lineWidth = 1; ctx.stroke(); }
      if (end === b) { path(b * R, b); ctx.strokeStyle = rgba(k >= 0 ? c : ink, k >= 0 ? 1 : 0.5 + g * 0.5); ctx.lineWidth = 1.3; ctx.stroke(); }
    });
    ctx.fillStyle = rgba(ink, 0.75); ctx.beginPath(); ctx.arc(cx, cy, R * 0.022 + 1, 0, 7); ctx.fill();
  }, { fps: 40 });
  const find = (e: React.PointerEvent<HTMLCanvasElement>) => { const c = e.currentTarget, r = c.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / c.offsetWidth), y = (e.clientY - r.top - r.height / 2) / (r.height / c.offsetHeight), R = (Math.min(c.offsetWidth, c.offsetHeight) / 2 - 4) / 1.1, d = Math.hypot(x, y) / R, q = d / bend(Math.atan2(y, x), d); return rings[edges.current.findIndex((v) => q <= v)]?.id; };
  return (
    <section aria-label={title} className={cn('g-plate @container min-w-0 p-5 text-g-ink', className)}>
      <header className="flex items-baseline justify-between gap-3"><h3 className="text-g-label">{title}</h3><p className="text-g-caption text-g-muted tabular-nums">{sum.toLocaleString('en-US')} {unit}</p></header>
      <div className="mt-4 grid items-center gap-x-8 gap-y-5 @lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <canvas ref={ref} role="img" aria-label={`${rings.length} rings, from ${rings[0]?.label} to ${rings.at(-1)?.label}`} className="aspect-square w-full max-w-72 cursor-pointer justify-self-center" onPointerMove={(e) => setOver(find(e))} onPointerLeave={() => setOver(undefined)} onClick={(e) => { const id = find(e as unknown as React.PointerEvent<HTMLCanvasElement>); if (id) setSel(id); }} />
        <div className="min-w-0"><div aria-live="polite" className="min-h-23">{now && <div key={now.id} className="animate-g-in"><p className="text-g-caption text-g-muted tabular-nums">{now.label}, {now.value} {unit}</p><p className="mt-1 text-g-h4">{now.event?.title ?? 'A month like others'}</p><p className="mt-1 text-g-body-sm text-g-muted">{now.event?.text ?? 'Nothing special happened. The ring says how much was done.'}</p></div>}</div>
          <ul className="mt-3 border-t border-g-line pt-2">{events.map((r, k) => <li key={r.id}><button type="button" aria-pressed={sel === r.id} onClick={() => setSel(r.id)} onPointerEnter={() => setOver(r.id)} onPointerLeave={() => setOver(undefined)} className={cn('-mx-2 flex w-[calc(100%+16px)] cursor-pointer items-center gap-2.5 rounded-g-md px-2 py-1.5 text-left text-g-body-sm outline-none transition-colors hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus', sel === r.id && 'font-medium')}><span aria-hidden className={cn('size-2 rounded-g-full', DOT[k % 5])} /><span className="min-w-0 flex-1 truncate">{r.event!.title}</span><span className="text-g-caption font-normal text-g-muted">{r.label}</span></button></li>)}</ul></div>
      </div>
    </section>
  );
}
