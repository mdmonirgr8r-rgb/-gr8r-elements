'use client';
import { useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { rgba, useCanvas } from '@/lib/gr8r/canvas';
import { useSize } from '@/lib/gr8r/hooks';
import type { Tone } from '@/lib/gr8r/types';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export interface FlowPoint {
  id: string;
  label: string;
  icon?: IconName;
  /** Which column it stands in, from 0. */ column: number;
  tone?: Tone;
}
export interface FlowLink {
  from: string;
  to: string;
  value: number;
  tone?: Tone;
  /** One of the six colors for data, in place of a tone. */ series?: number;
  /** What it means, for the note at the pointer. */ note?: string;
}
export interface DotFlowProps {
  points: readonly FlowPoint[];
  links: readonly FlowLink[];
  /** What it shows, in one sentence. */ label: string;
  /** Written after a value, for example "requests a second". */ unit?: string;
  format?: (n: number) => string;
  /** Id of a point. Everything that does not pass through it steps back. */ focus?: string;
  height?: number;
  className?: string;
}
interface Band { link: FlowLink; i: number; x1: number; x2: number; y1: number; y2: number; size: number }
const smooth = (u: number) => u * u * (3 - 2 * u), hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** What flows from where to where, drawn as dots that travel. The width of a stream is its amount. */
export function DotFlow({ points, links, label, unit = '', format = formatNumber, focus, height = 220, className }: DotFlowProps) {
  const [box, size] = useSize<HTMLDivElement>(), [over, setOver] = useState<{ i: number; x: number; y: number } | null>(null), fade = useRef<number[]>([]), tight = size.width < 440, padL = tight ? 40 : 104, padR = tight ? 40 : 104;
  const plan = useMemo(() => {
    const cols = Math.max(...points.map((p) => p.column)) + 1, w = Math.max(80, (size.width || 600) - padL - padR), sum = (id: string) => Math.max(links.filter((l) => l.from === id).reduce((n, l) => n + l.value, 0), links.filter((l) => l.to === id).reduce((n, l) => n + l.value, 0)), all = Array.from({ length: cols }, (_, c) => points.filter((p) => p.column === c));
    const gap = 34, k = Math.min(...all.map((c) => (height - 40 - gap * (c.length - 1)) / (c.reduce((n, p) => n + sum(p.id), 0) || 1))), at = new Map<string, { x: number; y: number; h: number; out: number; in: number }>();
    all.forEach((c, i) => { const h = c.reduce((n, p) => n + Math.max(4, sum(p.id) * k), 0) + gap * (c.length - 1); let y = 28 + (height - 40 - h) / 2; for (const p of c) { const q = Math.max(4, sum(p.id) * k); at.set(p.id, { x: padL + (w * i) / Math.max(1, cols - 1), y, h: q, out: 0, in: 0 }); y += q + gap; } });
    const order = (id: string) => at.get(id)?.y ?? 0, bands: Band[] = links.map((link, i) => ({ link, i, x1: 0, x2: 0, y1: 0, y2: 0, size: Math.max(2, link.value * k) }));
    for (const b of [...bands].sort((a, c) => order(a.link.to) - order(c.link.to))) { const a = at.get(b.link.from); if (!a) continue; b.x1 = a.x; b.y1 = a.y + a.out; a.out += b.size; }
    for (const b of [...bands].sort((a, c) => order(a.link.from) - order(c.link.from))) { const a = at.get(b.link.to); if (!a) continue; b.x2 = a.x; b.y2 = a.y + a.in; a.in += b.size; }
    return { at, bands: bands.filter((b) => b.link.value > 0) };
  }, [points, links, size.width, height, padL, padR]);
  /* A stream belongs to the focus when a way leads from one to the other. */
  const lit = useMemo(() => { if (!focus) return null; const on = new Set<number>(), walk = (id: string, dir: 'from' | 'to') => links.forEach((l, i) => { if (l[dir] === id && !on.has(i)) { on.add(i); walk(dir === 'from' ? l.to : l.from, dir); } }); walk(focus, 'from'); const f = new Set(on); on.clear(); walk(focus, 'to'); return new Set([...f, ...on]); }, [focus, links]);
  const shown = (i: number) => (over ? over.i === i : lit ? lit.has(i) : true);
  const ref = useCanvas(({ ctx, t, dt, color, still }) => {
    const rest = color('line-strong'), CELL = 6;
    for (const b of plan.bands) {
      const want = shown(b.i) ? 1 : 0.16, f = (fade.current[b.i] = still || !dt ? want : (fade.current[b.i] ?? 1) + (want - (fade.current[b.i] ?? 1)) * Math.min(1, dt * 9)), tone = color(b.link.series ? `data-${b.link.series}` : b.link.tone && b.link.tone !== 'idle' ? b.link.tone : 'data-1'), rows = Math.max(1, Math.round(b.size / CELL)), long = b.x2 - b.x1 - 10, n = Math.max(2, Math.floor(long / CELL));
      for (let r = 0; r < rows; r++) for (let s = 0; s < n; s++) {
        const u = (s + 0.5) / n, x = b.x1 + 5 + long * u, y = b.y1 + (b.y2 - b.y1) * smooth(u) + (rows === 1 ? b.size / 2 : ((r + 0.5) / rows) * b.size), go = s - t * (7 + hash(r, b.i) * 7), id = Math.floor(go / 5), part = go / 5 - id, on = hash(id + r * 7.3, b.i * 3.1 + r) > 0.62 && part < 0.72;
        ctx.fillStyle = on ? rgba(tone, f * (0.42 + 0.58 * part)) : rgba(rest, 0.5 * f);
        const d = on ? 3.1 : 1.5; ctx.fillRect(x - d / 2, y - d / 2, d, d);
      }
    }
    for (const [id, a] of plan.at) { const p = points.find((q) => q.id === id)!, on = !lit || id === focus || plan.bands.some((b) => lit.has(b.i) && (b.link.from === id || b.link.to === id)); ctx.fillStyle = rgba(color(p.tone && p.tone !== 'idle' ? p.tone : 'data-1'), on ? 1 : 0.28); ctx.beginPath(); ctx.roundRect?.(a.x - 1.5, a.y, 3, a.h, 1.5); ctx.fill(); }
  }, { fps: 40 });
  const find = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), k = e.currentTarget.clientWidth / (r.width || 1), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; const b = plan.bands.find((q) => { if (x < q.x1 || x > q.x2) return false; const top = q.y1 + (q.y2 - q.y1) * smooth((x - q.x1) / (q.x2 - q.x1)); return y >= top - 4 && y <= top + q.size + 4; }); setOver(b ? { i: b.i, x, y } : null); };
  /* In a narrow box, names lean outward and every second column has them below its bar, so they never meet. */
  const under = (c: number) => tight && c % 2 === 0;
  const name = (id: string) => points.find((p) => p.id === id)?.label ?? id, last = Math.max(...points.map((p) => p.column)), tip = over && links[over.i], total = tip ? links.filter((l) => l.from === tip.from).reduce((n, l) => n + l.value, 0) : 0;
  return (
    <figure className={cn('min-w-0', className)}>
      <div ref={box} className="relative" style={{ height }} onPointerMove={find} onPointerLeave={() => setOver(null)}>
        <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
        {points.map((p) => { const a = plan.at.get(p.id); if (!a || !size.width) return null; const first = p.column === 0, end = p.column === last, dim = lit && p.id !== focus && !plan.bands.some((b) => lit.has(b.i) && (b.link.from === p.id || b.link.to === p.id)); return <span key={p.id} aria-hidden title={p.label} className={cn('pointer-events-none absolute inline-flex h-6 max-w-28 items-center gap-1.5 rounded-g-sm border border-g-hairline bg-g-surface px-1.5 text-g-caption whitespace-nowrap shadow-g-1 transition-opacity duration-(--g-duration-base)', p.tone === 'error' ? 'text-g-error' : 'text-g-ink', first ? '-translate-x-full -translate-y-1/2' : end ? '-translate-y-1/2' : cn(!under(p.column) && '-translate-y-full', tight && last > 2 ? (p.column === 1 ? '-translate-x-[72%]' : '-translate-x-[28%]') : '-translate-x-1/2'), dim && 'opacity-40')} style={{ left: a.x + (first ? -8 : end ? 8 : 0), top: first || end ? a.y + a.h / 2 : under(p.column) ? a.y + a.h + 4 : a.y - 4 }}>{p.icon && <Icon name={p.icon} size={13} className={p.tone === 'error' ? undefined : 'text-g-muted'} />}{!(tight && (first || end)) && <span className="truncate">{p.label}</span>}</span>; })}
        {tip && over && <span className="pointer-events-none absolute z-10 grid w-max max-w-52 animate-g-in gap-0.5 rounded-g-md border border-g-line bg-g-surface px-3 py-2 text-g-caption text-g-muted shadow-g-2" style={{ left: Math.min(over.x + 14, Math.max(0, size.width - 190)), top: Math.min(over.y + 14, height - 74) }}><span>{name(tip.from)} to {name(tip.to).toLowerCase()}</span><span className="text-g-label text-g-ink tabular-nums">{format(tip.value)} {unit}</span><span className="tabular-nums">{tip.note ?? `${Math.round((tip.value / (total || 1)) * 100)}% of ${name(tip.from)}`}</span></span>}
      </div>
      <figcaption className="sr-only">{label} {links.filter((l) => l.value > 0).map((l) => `${name(l.from)} to ${name(l.to)}: ${format(l.value)} ${unit}`).join('. ')}</figcaption>
    </figure>
  );
}
