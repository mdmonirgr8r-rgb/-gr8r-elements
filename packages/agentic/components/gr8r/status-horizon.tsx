'use client';
import { useRef } from 'react';
import { rgba, useCanvas } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

export type Weather = 'idle' | 'reading' | 'writing' | 'waiting' | 'done';
export interface StatusHorizonProps { weather: Weather; /** One to four words. */ headline: string; /** What exactly happens. */ note?: string; /** Small and quiet, at the right. */ aside?: string; className?: string }
const ORDER: readonly Weather[] = ['idle', 'reading', 'writing', 'waiting', 'done'];
/** The state of an agent as a horizon: still water, waves, handwriting, a flag that calls you, and a sun when it is done. */
export function StatusHorizon({ weather, headline, note, aside, className }: StatusHorizonProps) {
  const mix = useRef<number[]>([]); if (!mix.current.length) mix.current = ORDER.map((o) => (o === weather ? 1 : 0));
  const ref = useCanvas(({ ctx, w, h, t, dt, color, still }) => {
    ORDER.forEach((o, i) => { mix.current[i] += ((o === weather ? 1 : 0) - mix.current[i]) * (still ? 1 : Math.min(1, dt * 3.5)); });
    const [idle, read, write, wait, done] = mix.current, T = still ? 1.4 : t, y0 = h * 0.72, ink = color('ink'), sun = color('data-2'), sea = color('data-1');
    /* The line is the sum of all states, so one turns into the next without a jump. */
    const line = (x: number) => { const q = x / w, side = Math.sin(q * 3.1416), a = x / 11 - T * 2.4; return y0 + idle * Math.sin(x / 70 + T * 0.7) * 1.2 - read * side * (Math.sin(x / 26 - T * 2.6) * 6 + Math.sin(x / 11 - T * 1.7) * 2) - write * side * Math.cos(a) * (5 + 9 * Math.abs(Math.sin(x / 47 - T * 0.5))) * (Math.sin(x / 29 - T * 0.8) > -0.75 ? 1 : 0.15) - wait * 0; };
    if (done > 0.02) { const r = h * 0.36, cx = w * 0.74, cy = y0 + r * 1.1 - done * r * 1.25; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, y0); ctx.clip(); const g = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 3.4); g.addColorStop(0, rgba(sun, 0.3 * done)); g.addColorStop(1, rgba(sun, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, y0); ctx.fillStyle = rgba(sun, 1); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.restore(); for (let k = 0; k < 4; k++) { const len = r * (1.7 - k * 0.36) * (1 + Math.sin(T * 1.2 + k) * 0.06); ctx.fillStyle = rgba(sun, (0.6 - k * 0.13) * done); ctx.fillRect(cx - len / 2, y0 + 5 + k * 5, len, 2); } }
    if (read > 0.02) for (let k = 1; k < 4; k++) { ctx.beginPath(); for (let x = 0; x <= w; x += 4) { const y = line(x + k * 14) + k * 6; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = rgba(sea, (0.5 - k * 0.12) * read); ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.beginPath(); for (let x = 0; x <= w; x += 2) x ? ctx.lineTo(x, line(x)) : ctx.moveTo(x, line(x)); ctx.strokeStyle = rgba(ink, 0.9); ctx.lineWidth = 1.75; ctx.lineJoin = 'round'; ctx.stroke();
    if (wait > 0.02) { const x = w * 0.74, top = y0 - h * 0.52 * wait, c = color('accent'), W = h * 0.44; ctx.strokeStyle = rgba(ink, wait); ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, top); ctx.stroke(); ctx.fillStyle = rgba(c, wait); ctx.beginPath(); ctx.moveTo(x, top); for (let k = 0; k <= 12; k++) ctx.lineTo(x + (k / 12) * W, top + Math.sin(k / 2.4 - T * 5) * (k / 12) * 3.4); for (let k = 12; k >= 0; k--) ctx.lineTo(x + (k / 12) * W, top + h * 0.24 + Math.sin(k / 2.4 - T * 5) * (k / 12) * 3.4); ctx.closePath(); ctx.fill(); }
  }, { fps: 40 });
  return (
    <div className={cn('g-plate relative min-w-0 overflow-hidden text-g-ink', className)}>
      <canvas ref={ref} aria-hidden className="block h-20 w-full" />
      <div role="status" className="flex items-end gap-3 px-5 pt-1 pb-4"><p key={headline} className="min-w-0 flex-1 animate-g-up"><span className="block text-g-h4">{headline}</span>{note && <span className="block truncate text-g-body-sm text-g-muted">{note}</span>}</p>{aside && <span className="shrink-0 text-g-caption text-g-muted tabular-nums">{aside}</span>}</div>
    </div>
  );
}
