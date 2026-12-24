'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/gr8r/icon';
import { Segmented } from '@/components/gr8r/tabs';
import { ease, random, rgba, useCanvas, type Rgb } from '@/lib/gr8r/canvas';
import { useSize } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export type RhythmView = 'grid' | 'clock' | 'hills';
export interface RhythmMapProps {
  title: string;
  description?: string;
  /** One row for each day, one number for each hour. */ values: readonly (readonly number[])[];
  days?: readonly string[];
  /** Writes a value, for example as 7.9%. */ format?: (n: number) => string;
  /** What a value is, for the note at the pointer. */ unit?: string;
  /** One or two sentences that say what the picture shows. */ story?: string;
  view?: RhythmView;
  defaultView?: RhythmView;
  onViewChange?: (v: RhythmView) => void;
  /** Change it to build the picture again out of dust. */ replay?: number;
  footer?: ReactNode;
  className?: string;
}
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], TAU = Math.PI * 2, OPEN = 0.13;
const mix = (a: Rgb, b: Rgb, k: number) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k)) as unknown as Rgb, two = (n: number) => String(n).padStart(2, '0');
/** A week by the hour. It builds itself out of dust, and says in words what it found. */
export function RhythmMap({ title, description, values, days = DAYS, format = String, unit = '', story, view, defaultView = 'grid', onViewChange, replay = 0, footer, className }: RhythmMapProps) {
  const [own, setOwn] = useState<RhythmView>(view ?? defaultView), v = view ?? own, [box, size] = useSize<HTMLDivElement>(), [at, setAt] = useState<{ d: number; h: number } | null>(null), began = useRef<number | null>(null), rows = values.length, cols = values[0]?.length ?? 24, last = useRef(0);
  const { min, max, best, mean, order } = useMemo(() => { const all = values.flatMap((r, d) => r.map((n, h) => ({ n, d, h }))).sort((a, b) => b.n - a.n); return { min: all.at(-1)?.n ?? 0, max: all[0]?.n ?? 1, best: all[0] ?? { n: 0, d: 0, h: 0 }, mean: all.reduce((s, x) => s + x.n, 0) / (all.length || 1), order: new Map(all.map((x, i) => [x.d * 100 + x.h, i + 1])) }; }, [values]);
  useEffect(() => { began.current = null; }, [v, replay]);
  const height = v === 'clock' ? Math.min(300, Math.max(220, size.width * 0.62)) : v === 'hills' ? 190 : Math.max(150, Math.min(236, (size.width - 44) / cols * rows * 1.12 + 22)), L = 38, B = 22;
  const dust = useMemo(() => { const r = random(0.731); return Array.from({ length: 2600 }, () => [r(), r(), r(), r()] as const); }, []);
  /** Middle, width and height of a cell, or for the clock its angles and radii. */
  const cell = (d: number, h: number, w: number) => { const cw = (w - L - 2) / cols, ch = (height - B) / rows; return { x: L + h * cw, y: d * ch, w: cw, h: ch }; }, ring = (d: number, h: number, w: number) => { const R = Math.min(w / 2, height / 2) - 14, r0 = R * 0.33, k = (R - r0) / rows, a = (h / cols) * (TAU - OPEN * 2) - Math.PI / 2 + OPEN; return { cx: w / 2, cy: height / 2, r1: r0 + (rows - 1 - d) * k, r2: r0 + (rows - d) * k, a1: a, a2: a + (TAU - OPEN * 2) / cols }; };
  const ref = useCanvas(({ ctx, w, h: H, t, color, font, still }) => {
    if (began.current === null || began.current > t) began.current = t;
    last.current = t;
    const now = still ? 9 : t - began.current, low = color('line'), a4 = color('aura-4'), a6 = color('aura-6'), a3 = color('aura-3'), a1 = color('aura-1'), muted = color('muted'), ink = color('ink'), base = color('surface');
    const ramp = (n: number) => { const k = (n - min) / (max - min || 1); return k < 0.25 ? mix(low, a4, k * 4) : k < 0.55 ? mix(a4, a6, (k - 0.25) / 0.3) : k < 0.8 ? mix(a6, a3, (k - 0.55) / 0.25) : mix(a3, a1, (k - 0.8) / 0.2); }, front = (now - 0.35) / 1.5, solid = (k: number) => ease((front - k) * 5), dim = (d: number, h: number) => (!at ? 1 : at.d === d && at.h === h ? 1 : at.d === d || at.h === h ? 0.85 : 0.26);
    ctx.font = `11px ${font}`; ctx.textBaseline = 'middle';
    const spot = (d: number, h: number, u: number, q: number): [number, number] => { if (v === 'clock') { const c = ring(d, h, w), a = c.a1 + (c.a2 - c.a1) * u, r = c.r1 + (c.r2 - c.r1) * q; return [c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r]; } const c = cell(d, h, w); return [c.x + c.w * u, c.y + c.h * q]; };
    if (v === 'hills') {
      const ch = (H - B - 34) / (rows - 1), wide = w - L - 2, up = (d: number, x: number) => { const p = x * (cols - 1), i = Math.min(cols - 2, Math.floor(p)), k = p - i, e = k * k * (3 - 2 * k), r = values[d]; return ((r[i] + (r[i + 1] - r[i]) * e - min) / (max - min || 1)) * 38; };
      for (let d = 0; d < rows; d++) {
        const y0 = 36 + d * ch, g = ctx.createLinearGradient(L, 0, L + wide, 0); for (let i = 0; i < cols; i++) { const s = solid(i / cols) * (at && at.d !== d ? 0.3 : 1); g.addColorStop(i / (cols - 1), rgba(ramp(values[d][i]), s)); }
        ctx.beginPath(); ctx.moveTo(L, y0); for (let x = 0; x <= wide; x += 3) ctx.lineTo(L + x, y0 - up(d, x / wide)); ctx.lineTo(L + wide, y0); ctx.closePath(); ctx.fillStyle = rgba(base, 1); ctx.fill(); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); for (let x = 0; x <= wide * Math.min(1, Math.max(0, front)); x += 3) { const y = y0 - up(d, x / wide); if (x) ctx.lineTo(L + x, y); else ctx.moveTo(L, y); } ctx.strokeStyle = rgba(at?.d === d ? ink : base, at?.d === d ? 0.9 : 0.75); ctx.lineWidth = at?.d === d ? 1.5 : 1.2; ctx.stroke();
      }
      if (at) { const x = L + (at.h / (cols - 1)) * wide, y = 36 + at.d * ch - up(at.d, at.h / (cols - 1)); ctx.strokeStyle = rgba(ink, 0.35); ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H - B); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = rgba(ink, 1); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill(); }
    } else for (let d = 0; d < rows; d++) for (let h = 0; h < cols; h++) {
      const a = solid(h / cols) * dim(d, h); if (a <= 0) continue; ctx.fillStyle = rgba(ramp(values[d][h]), a); const on = at?.d === d && at.h === h;
      if (v === 'grid') { const c = cell(d, h, w), g = Math.max(1, Math.min(3, c.w * 0.11)); ctx.beginPath(); ctx.roundRect?.(c.x + g / 2, c.y + g / 2, c.w - g, c.h - g, Math.min(5, c.w * 0.24)); ctx.fill(); if (on) { ctx.strokeStyle = rgba(ink, 1); ctx.lineWidth = 1.5; ctx.stroke(); } }
      else { const c = ring(d, h, w), g = 0.012; ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r2 - 0.9, c.a1 + g, c.a2 - g); ctx.arc(c.cx, c.cy, c.r1 + 0.9, c.a2 - g * 1.5, c.a1 + g * 1.5, true); ctx.closePath(); ctx.fill(); if (on) { ctx.strokeStyle = rgba(ink, 1); ctx.lineWidth = 1.5; ctx.stroke(); } }
    }
    /* The dust that becomes the picture. */
    if (now < 2.9) for (const [a, b, c, e] of dust) {
      const h = Math.floor(a * cols), d = Math.floor(b * rows), start = 0.12 + (h / cols) * 1.35 + e * 0.25, p = (now - start) / 0.72; if (p < -0.7 || p >= 1.05) continue;
      const q = ease(p), [X, Y] = v === 'hills' ? [L + a * (w - L - 2), 34 + d * ((H - B - 34) / (rows - 1)) - c * 20] : spot(d, h, (a * cols) % 1, (b * rows) % 1), far = 1 - q, wind = Math.sin(now * 3 + c * 6 + d) * 16, x = X - far * (70 + c * 130) + wind * far, y = Y + far * (Math.sin(a * 9 + now * 2.4) * 70 + (e - 0.5) * 90);
      ctx.fillStyle = rgba(mix(c > 0.5 ? a3 : a6, ramp(values[d][h]), q), Math.min(1, p + 0.7) * (p > 0.8 ? Math.max(0, (1.05 - p) * 4) : 0.85)); const s = 0.9 + e * 1.1; ctx.fillRect(x, y, s, s);
    }
    ctx.textAlign = v === 'clock' ? 'center' : 'left';
    if (v === 'clock') for (const h of [0, 6, 12, 18]) { const c = ring(0, h, w), r = c.r2 + 9; ctx.fillStyle = rgba(at?.h === h ? ink : muted, 1); ctx.fillText(two(h), c.cx + Math.cos(c.a1) * r, c.cy + Math.sin(c.a1) * r); }
    else { for (let d = 0; d < rows; d++) { const y = v === 'hills' ? 34 + d * ((H - B - 34) / (rows - 1)) - 4 : cell(d, 0, w).y + cell(d, 0, w).h / 2; ctx.fillStyle = rgba((at?.d ?? best.d) === d ? ink : muted, 1); ctx.fillText(days[d], 0, y); } ctx.textAlign = 'center'; for (let h = 0; h < cols; h += 3) { const x = v === 'hills' ? L + (h / (cols - 1)) * (w - L - 2) : cell(0, h, w).x + cell(0, h, w).w / 2; ctx.fillStyle = rgba(at?.h === h ? ink : muted, 1); ctx.fillText(two(h), Math.max(L + 7, x), H - 8); } }
  });
  const find = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), k = e.currentTarget.clientWidth / (r.width || 1), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, w = size.width; let d = -1, h = -1; if (v === 'clock') { const c = ring(0, 0, w), far = Math.hypot(x - c.cx, y - c.cy), k2 = c.r2 - c.r1, a = (Math.atan2(y - c.cy, x - c.cx) + Math.PI / 2 + TAU) % TAU; d = Math.floor((c.r2 - far) / k2); h = Math.floor(((a - OPEN) / (TAU - OPEN * 2)) * cols); } else { h = v === 'hills' ? Math.round(((x - L) / (w - L - 2)) * (cols - 1)) : Math.floor(((x - L) / (w - L - 2)) * cols); d = v === 'hills' ? Math.round((y - 26) / ((height - B - 34) / (rows - 1))) : Math.floor((y / (height - B)) * rows); } setAt(d >= 0 && d < rows && h >= 0 && h < cols ? { d, h } : null); };
  const key = (e: React.KeyboardEvent) => { const m = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (e.key === 'Escape' && at) { e.stopPropagation(); return setAt(null); } if (!m) return; e.preventDefault(); const p = at ?? { d: best.d, h: best.h }; setAt(at ? { d: Math.min(rows - 1, Math.max(0, p.d + m[0])), h: Math.min(cols - 1, Math.max(0, p.h + m[1])) } : p); };
  const now = at ? values[at.d][at.h] : best.n, spot = at ?? best, dayMean = values[spot.d].reduce((a, b) => a + b, 0) / cols, hourMean = values.reduce((a, r) => a + r[spot.h], 0) / rows, place = (() => { if (!at) return { x: 0, y: 0 }; if (v === 'clock') { const c = ring(at.d, at.h, size.width), a = (c.a1 + c.a2) / 2; return { x: c.cx + Math.cos(a) * c.r2, y: c.cy + Math.sin(a) * c.r2 }; } if (v === 'hills') return { x: L + (at.h / (cols - 1)) * (size.width - L - 2), y: 30 + at.d * ((height - B - 34) / (rows - 1)) }; const c = cell(at.d, at.h, size.width); return { x: c.x + c.w, y: c.y + c.h }; })(), words = story?.split(' ') ?? [];
  return (
    <section className={cn('@container relative min-w-0 rounded-g-xl border border-g-line bg-g-surface p-5 text-g-ink shadow-g-1', className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3"><div className="min-w-0"><h3 className="text-g-h6">{title}</h3>{description && <p className="mt-0.5 text-g-caption text-g-muted">{description}</p>}</div><div className="@sm:text-right"><p className="text-g-caption text-g-muted">{at ? 'Here' : 'Best hour'}</p><p className="font-g-mono text-g-body-sm tabular-nums">{days[spot.d]} {two(spot.h)}:00 <span className="text-g-accent">{format(now)}</span></p></div></header>
      <div ref={box} role="group" tabIndex={0} aria-label={`${title}. The best hour is ${LONG[best.d] ?? days[best.d]} at ${best.h}:00 with ${format(best.n)} ${unit}. Use the arrow keys to read other hours.`} onKeyDown={key} onBlur={() => setAt(null)} onPointerMove={find} onPointerLeave={() => setAt(null)} className="relative mt-4 cursor-crosshair rounded-g-md outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-4 focus-visible:ring-offset-g-surface" style={{ height }}>
        <canvas ref={ref} aria-hidden className="absolute inset-0 size-full font-g-mono" />
        {v === 'clock' && <span aria-hidden className="pointer-events-none absolute inset-0 grid place-content-center text-center text-g-caption text-g-muted"><span>{days[spot.d]}</span><span className="font-g-mono text-g-body font-medium text-g-ink">{two(spot.h)}:00</span><span className="font-g-mono text-g-accent">{format(now)}</span></span>}
        {at && <div aria-live="polite" className="pointer-events-none absolute z-10 w-48 animate-g-in rounded-g-lg border border-g-line bg-g-surface text-g-caption shadow-g-2" style={{ left: Math.max(0, Math.min(size.width - 192, place.x + 10)), top: Math.min(place.y + 10, height - 60) }}><p className="flex items-center gap-1.5 border-b border-g-hairline px-3 py-1.5"><Icon name={at.h > 6 && at.h < 19 ? 'sun' : 'moon'} size={13} className="text-g-accent" />{LONG[at.d] ?? days[at.d]}<span className="ml-auto font-g-mono text-g-muted">{two(at.h)}:00</span></p><div className="px-3 py-2"><p className="flex items-baseline gap-2"><span className="text-g-h5 tabular-nums">{format(now)}</span><span className="rounded-g-full bg-g-sunken px-1.5 text-g-muted tabular-nums">{(now / (mean || 1)).toFixed(1)}×</span></p>{unit && <p className="text-g-muted">{unit}</p>}<dl className="mt-2 grid grid-cols-2 gap-2 border-t border-g-hairline pt-2"><div><dt className="text-g-muted">This day</dt><dd className="font-medium tabular-nums">{format(+dayMean.toFixed(1))}</dd></div><div><dt className="text-g-muted">This hour</dt><dd className="font-medium tabular-nums">{format(+hourMean.toFixed(1))}</dd></div></dl><p className="mt-2 flex justify-between border-t border-g-hairline pt-2 text-g-muted">Rank<span className="font-medium text-g-ink tabular-nums">{order.get(at.d * 100 + at.h)} of {rows * cols}</span></p></div></div>}
      </div>
      {story && <p key={`${v}${replay}`} className="mt-4 text-g-body-sm text-g-ink">{words.map((w, i) => <span key={i} className="animate-g-word" style={{ animationDelay: `${1500 + i * 34}ms` }}>{w} </span>)}</p>}
      <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-g-caption text-g-muted"><span className="inline-flex items-center gap-2 tabular-nums">{format(min)}<span aria-hidden className="h-1.5 w-24 rounded-g-full bg-linear-to-r from-g-line via-g-aura-6 via-55% to-g-aura-1" />{format(max)}</span>{footer}<span className="ml-auto"><Segmented size="sm" label="View" value={v} onValueChange={(x) => { if (view === undefined) setOwn(x); onViewChange?.(x); }} options={[{ value: 'grid', label: 'Grid' }, { value: 'clock', label: 'Clock' }, { value: 'hills', label: 'Hills' }]} /></span></footer>
    </section>
  );
}
