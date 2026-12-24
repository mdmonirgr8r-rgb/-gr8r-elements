'use client';
import { useId, useRef } from 'react';
import { ease, random, rgba, useCanvas } from '@/lib/gr8r/canvas';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface ThoughtLevel { id: string; label: string; /** What it means for the person, for example "about 2 min". */ note?: string; /** When to choose it. */ text?: string }
export interface ThoughtTreeProps { label?: string; levels: readonly ThoughtLevel[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; className?: string }
interface Twig { x: number; y: number; a: number; len: number; deep: number; born: number; bend: number; leaf: number; up: number }
/** A tree that is 1 high. It is planned once, and grows as far as the level allows. */
const plan = () => {
  const f = random(0.417), all: Twig[] = [], grow = (x: number, y: number, a: number, len: number, deep: number, born: number, up: number) => { const bend = (f() - 0.5) * 0.5, i = all.push({ x, y, a, len, deep, born, bend, leaf: f(), up }) - 1; if (deep >= 6) return; const X = x + Math.cos(a + bend / 2) * len, Y = y + Math.sin(a + bend / 2) * len, n = deep < 1 ? 3 : f() > 0.42 ? 3 : 2; for (let k = 0; k < n; k++) grow(X, Y, a + bend + ((k - (n - 1) / 2) * 0.62 + (f() - 0.5) * 0.36), len * (0.68 + f() * 0.14), deep + 1, (deep + 1) / 7 + f() * 0.12, i); };
  grow(0, 0, -Math.PI / 2, 0.235, 0, 0, -1); return all;
};
/** How hard a model should think, as a tree. More effort lets more thoughts branch off. */
export function ThoughtTree({ label = 'How hard to think', levels, value, defaultValue, onValueChange, className }: ThoughtTreeProps) {
  const id = useId(), [now, set] = useControlled(value, defaultValue ?? levels[0]?.id ?? '', onValueChange), i = Math.max(0, levels.findIndex((l) => l.id === now)), n = Math.max(1, levels.length - 1), goal = 0.3 + (i / n) * 0.78, tall = useRef(0.1), tree = useRef<Twig[]>([]), level = levels[i]; if (!tree.current.length) tree.current = plan();
  const ref = useCanvas(({ ctx, w, h, t, dt, color, still }) => {
    tall.current += (goal - tall.current) * (still ? 1 : Math.min(1, dt * 2.6)); const G = tall.current, S = Math.min(h * 1.02, w * 0.92), ox = w / 2, oy = h - 6, ink = color('ink'), leaf = ['data-3', 'aura-7', 'aura-8', 'data-3'].map(color), T = still ? 0 : t, tips: (readonly [number, number, number])[] = [];
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(color('line-strong'), 1); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w * 0.16, oy); ctx.lineTo(w * 0.84, oy); ctx.stroke();
    for (const b of tree.current) {
      const p = ease((G - b.born) / 0.26); if (p <= 0) { tips.push([0, 0, 0]); continue; }
      const from = b.up < 0 ? ([ox, oy, 0] as const) : tips[b.up], sway = from[2] + Math.sin(T * 0.9 + b.deep * 0.8 + b.leaf * 3) * 0.012 * b.deep, a = b.a + sway, L = b.len * S * p, mx = from[0] + Math.cos(a) * L * 0.5, my = from[1] + Math.sin(a) * L * 0.5, x = from[0] + Math.cos(a + b.bend / 2) * L, y = from[1] + Math.sin(a + b.bend / 2) * L; tips.push([x, y, sway]);
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo(mx, my, x, y); ctx.strokeStyle = rgba(ink, 0.86); ctx.lineWidth = Math.max(0.7, (5.4 - b.deep) * 0.95 * (0.45 + G * 0.55)); ctx.stroke();
      if (b.deep > 2 && p > 0.6) { const s = (p - 0.6) * 2.5 * (3.6 + b.leaf * 3.4); ctx.fillStyle = rgba(leaf[Math.floor(b.leaf * 4)], 0.92); ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.62, a + b.leaf * 2 - 1, 0, 7); ctx.fill(); }
    }
  }, { fps: 40 });
  return (
    <div className={cn('g-plate min-w-0 p-5 text-g-ink', className)}>
      <label htmlFor={id} className="text-g-label">{label}</label>
      <canvas ref={ref} aria-hidden className="mt-1 h-52 w-full" />
      <div className="mt-4 flex items-baseline justify-between gap-3"><span key={now} className="animate-g-up text-g-h4">{level?.label}</span><span className="text-g-caption text-g-muted tabular-nums">{level?.note}</span></div>{level?.text && <p className="mt-0.5 min-h-10 text-g-caption text-g-muted">{level.text}</p>}
      <div className="relative mt-3 h-8 rounded-g-md outline-g-focus has-[:focus-visible]:outline-2">
        <span aria-hidden className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-g-full bg-g-line-strong"><span className="block h-full origin-left rounded-g-full bg-g-ink transition-[width] duration-(--g-duration-slow) ease-g-out" style={{ width: `${(i / n) * 100}%` }} /></span>
        <span aria-hidden className="absolute inset-x-2 inset-y-0">{levels.map((l, k) => <span key={l.id} className={cn('absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-g-full border-2 border-g-surface transition-[width,height,background-color] duration-(--g-duration-base) ease-g-out', k === i ? 'size-5 bg-g-accent' : k < i ? 'size-3 bg-g-ink' : 'size-3 bg-g-line-strong')} style={{ left: `${(k / n) * 100}%` }} />)}</span>
        <input id={id} type="range" min={0} max={levels.length - 1} step={1} value={i} aria-valuetext={`${level?.label}${level?.note ? `, ${level.note}` : ''}`} onChange={(e) => set(levels[+e.target.value].id)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </div>
    </div>
  );
}
