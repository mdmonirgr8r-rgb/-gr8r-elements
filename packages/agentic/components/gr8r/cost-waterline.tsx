'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/gr8r/button';
import { rgba, useCanvas } from '@/lib/gr8r/canvas';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface CostWaterlineProps {
  title: string;
  description?: string;
  /** What each past run cost. */ runs: readonly number[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (limit: number) => void;
  /** Top of the scale. */ max: number;
  step?: number;
  format?: (n: number) => string;
  /** The limit that counts now. A button takes the new one over. */ saved?: number;
  onSave?: (limit: number) => void;
  className?: string;
}
/** Past runs as a coast, from cheap to dear. Pull the water up or down: what stays dry would have been stopped. */
export function CostWaterline({ title, description, runs, value, defaultValue, onValueChange, max, step = 0.05, format = (n) => `$${n.toFixed(2)}`, saved, onSave, className }: CostWaterlineProps) {
  const [limit, set] = useControlled(value, defaultValue ?? saved ?? max / 2, onValueChange), [drag, setDrag] = useState(false), shown = useRef(limit), box = useRef<HTMLDivElement>(null), grip = useRef<HTMLDivElement>(null), sorted = [...runs].sort((a, b) => a - b), dry = sorted.filter((r) => r > limit).length, under = sorted.length - dry, clamp = (n: number) => +Math.min(max, Math.max(0, Math.round(n / step) * step)).toFixed(4);
  const ref = useCanvas(({ ctx, w, h, t, dt, color, still }) => {
    shown.current += (limit - shown.current) * (still || drag ? 1 : Math.min(1, dt * 10));
    const top = 14, H = h - top, y = (v: number) => top + H - (v / max) * H, n = sorted.length, gap = n > 160 ? 0.8 : 1.5, bw = w / n, level = y(shown.current), water = color('aura-5'), ink = color('ink'), wave = (x: number, k = 1) => level + (still ? 0 : Math.sin(x / 38 + t * 1.5 * k) * 1.8 + Math.sin(x / 17 - t * 1.1) * 0.9);
    ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 4) ctx.lineTo(x, wave(x)); ctx.lineTo(w, h); ctx.closePath();
    const g = ctx.createLinearGradient(0, level, 0, h); g.addColorStop(0, rgba(water, 0.42)); g.addColorStop(1, rgba(water, 0.1)); ctx.fillStyle = g; ctx.fill();
    sorted.forEach((c, i) => { const a = y(c), x = i * bw, over = a < level; ctx.fillStyle = rgba(ink, over ? 0.18 : 0.72); ctx.fillRect(x, over ? level : a, bw - gap, h - (over ? level : a)); if (over) { ctx.fillStyle = rgba(color('accent'), 0.92); ctx.fillRect(x, a, bw - gap, level - a - 1); } });
    ctx.beginPath(); for (let x = 0; x <= w; x += 4) x ? ctx.lineTo(x, wave(x)) : ctx.moveTo(x, wave(x)); ctx.strokeStyle = rgba(color('data-1'), 1); ctx.lineWidth = 1.75; ctx.stroke();
  }, { fps: 40 });
  const from = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(), k = r.height / box.current!.offsetHeight; set(clamp(max * (1 - (e.clientY - r.top - 14 * k) / (r.height - 14 * k)))); };
  return (
    <section aria-label={title} className={cn('g-plate min-w-0 text-g-ink', className)}>
      <header className="px-5 pt-4"><h3 className="text-g-label">{title}</h3>{description && <p className="mt-0.5 text-g-caption text-g-muted">{description}</p>}</header>
      <div ref={box} className="relative mt-3 h-52 cursor-ns-resize touch-none" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); grip.current?.focus({ preventScroll: true }); e.preventDefault(); setDrag(true); from(e); }} onPointerMove={(e) => drag && from(e)} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
        <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
        <div ref={grip} role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Limit for one run" aria-valuemin={0} aria-valuemax={max} aria-valuenow={limit} aria-valuetext={`${format(limit)}, ${under} of ${runs.length} past runs would finish`} onKeyDown={(e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d) { e.preventDefault(); set(clamp(limit + d * step)); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); set(e.key === 'Home' ? 0 : max); } }} className={cn('absolute left-4 flex h-8 -translate-y-1/2 cursor-grab items-center gap-2 rounded-g-full bg-g-ink pr-3.5 pl-2.5 text-g-label text-g-surface tabular-nums shadow-g-2 outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-2 active:cursor-grabbing', !drag && 'transition-[top] duration-(--g-duration-slow) ease-g-out motion-reduce:transition-none')} style={{ top: `clamp(16px, calc(14px + (100% - 14px) * ${1 - limit / max}), calc(100% - 18px))` }}><span aria-hidden className="grid gap-[3px]"><span className="block h-px w-2.5 bg-current" /><span className="block h-px w-2.5 bg-current" /></span>{format(limit)}</div>
      </div>
      <footer className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-g-line px-5 py-4"><p aria-live="polite" className="min-w-0 flex-1 basis-56 text-g-body-sm text-g-muted"><span className="font-medium text-g-ink tabular-nums">{under} of {runs.length}</span> past runs would finish. {dry > 0 ? <><span className="font-medium text-g-ink tabular-nums">{dry}</span> would stop and ask you.</> : 'None would stop.'}</p>{onSave && <Button size="sm" disabled={limit === saved} onClick={() => onSave(limit)}>{limit === saved ? 'Limit is set' : `Set to ${format(limit)}`}</Button>}</footer>
    </section>
  );
}
