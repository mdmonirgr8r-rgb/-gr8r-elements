'use client';
import { useId, useRef, useState } from 'react';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export type Hours = readonly [from: number, to: number];
export interface QuietHoursProps { label: string; /** Minutes since midnight. */ value?: Hours; defaultValue?: Hours; onValueChange?: (v: Hours) => void; /** What waits in this time, in one sentence. */ note?: string; /** Ends of the day that is shown, in hours. */ day?: readonly [number, number]; step?: number; /** Shortest time, in minutes. */ least?: number; className?: string }
const W = 400, CX = W / 2, CY = 176, R = 148, clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** A time in which agents do not disturb. Pull both ends along the way of the sun. */
export function QuietHours({ label, value, defaultValue = [540, 720], onValueChange, note, day = [6, 22], step = 15, least = 30, className }: QuietHoursProps) {
  const id = useId(), [[from, to], set] = useControlled<Hours>(value, defaultValue, onValueChange), [drag, setDrag] = useState(-1), svg = useRef<SVGSVGElement>(null), a0 = day[0] * 60, a1 = day[1] * 60, ang = (m: number) => Math.PI * (1 - (m - a0) / (a1 - a0)), at = (m: number, r = R) => [CX + Math.cos(ang(m)) * r, CY - Math.sin(ang(m)) * r] as const, arc = (m: number, n: number, r = R) => { const [x, y] = at(m, r), [X, Y] = at(n, r); return `M${x} ${y}A${r} ${r} 0 0 1 ${X} ${Y}`; };
  const put = (k: number, m: number) => { const v = Math.round(m / step) * step; set(k ? [from, Math.min(a1, Math.max(from + least, v))] : [Math.max(a0, Math.min(to - least, v)), to]); }, move = (e: React.PointerEvent) => { if (drag < 0) return; const r = svg.current!.getBoundingClientRect(), k = W / r.width, a = Math.atan2(CY - (e.clientY - r.top) * k, (e.clientX - r.left) * k - CX); put(drag, a0 + (1 - Math.min(Math.PI, Math.max(0, a < -1.57 ? Math.PI : a)) / Math.PI) * (a1 - a0)); };
  const span = to - from, long = `${Math.floor(span / 60) ? `${Math.floor(span / 60)} h ` : ''}${span % 60 ? `${span % 60} min` : ''}`.trim();
  return (
    <section aria-labelledby={`${id}t`} className={cn('g-plate min-w-0 px-5 pt-4 pb-5 text-g-ink', className)}>
      <h3 id={`${id}t`} className="text-g-label">{label}</h3>
      <div className="relative mt-3">
        <svg ref={svg} viewBox={`0 0 ${W} 204`} className="block w-full touch-none overflow-visible" onPointerMove={move} onPointerUp={() => setDrag(-1)} onPointerCancel={() => setDrag(-1)}>
          <defs><linearGradient id={`${id}s`.replace(/:/g, '')} gradientUnits="userSpaceOnUse" x1={CX - R} x2={CX + R} y1="0" y2="0"><stop offset="0" stopColor="var(--g-aura-5)" /><stop offset=".45" stopColor="var(--g-aura-8)" /><stop offset=".72" stopColor="var(--g-aura-1)" /><stop offset="1" stopColor="var(--g-aura-6)" /></linearGradient></defs>
          <path d={arc(a0, a1)} fill="none" className="stroke-g-well" strokeWidth="26" strokeLinecap="round" />
          {Array.from({ length: (day[1] - day[0]) * 2 + 1 }, (_, k) => { const m = a0 + k * 30, full = k % 2 === 0, [x, y] = at(m, R - 22), [X, Y] = at(m, R - (full ? 29 : 25)); return <line key={k} x1={x} y1={y} x2={X} y2={Y} strokeWidth="1.2" strokeLinecap="round" className={m >= from && m <= to ? 'stroke-g-ink' : 'stroke-g-line-strong'} />; })}
          <path d={arc(from, to)} fill="none" stroke={`url(#${`${id}s`.replace(/:/g, '')})`} strokeWidth="26" strokeLinecap="round" />
          {[from, to].map((m, k) => { const [x, y] = at(m); return <g key={k} role="slider" tabIndex={0} aria-label={k ? 'End' : 'Start'} aria-valuemin={k ? from + least : a0} aria-valuemax={k ? a1 : to - least} aria-valuenow={m} aria-valuetext={clock(m)} transform={`translate(${x} ${y})`} className="group cursor-grab outline-none active:cursor-grabbing" onPointerDown={(e) => { svg.current!.setPointerCapture(e.pointerId); (e.currentTarget as SVGGElement).focus({ preventScroll: true }); setDrag(k); }} onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 }[e.key]; if (d) { e.preventDefault(); put(k, m + d * step); } }}><circle r="22" fill="transparent" /><circle r="16" fill="none" strokeWidth="2" className="stroke-transparent group-focus-visible:stroke-g-focus" /><circle r={drag === k ? 11.5 : 10} className="fill-white stroke-black/15 transition-[r] duration-(--g-duration-fast)" strokeWidth="1" /><circle r="2.2" className="fill-black/70" /></g>; })}
          {[day[0], (day[0] + day[1]) / 2, day[1]].map((h, k) => k !== 1 && <text key={h} x={at(h * 60)[0]} y={CY + 26} textAnchor="middle" className="fill-g-muted text-[12px] tabular-nums">{clock(h * 60)}</text>)}
        </svg>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-[10%] text-center"><p className="text-g-h2 tabular-nums">{long}</p><p className="mt-0.5 text-g-body-sm text-g-muted tabular-nums">{clock(from)} to {clock(to)}</p></div>
      </div>
      {note && <p className="mt-3 border-t border-g-line pt-3 text-g-caption text-g-muted">{note}</p>}
    </section>
  );
}
