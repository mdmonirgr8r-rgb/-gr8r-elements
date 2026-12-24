'use client';
import { useEffect, useRef } from 'react';
import { ease, random, rgba, useCanvas } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

/** What the agent does. Every word has a movement of its own, so it is known before it is read. */
export type OrbVerb = 'working' | 'composing' | 'planning' | 'connecting' | 'listening' | 'solving' | 'thinking' | 'searching' | 'speaking' | 'done' | 'error';
const WORD: Record<OrbVerb, string> = { working: 'Working', composing: 'Composing', planning: 'Planning', connecting: 'Connecting', listening: 'Listening', solving: 'Solving', thinking: 'Thinking', searching: 'Searching', speaking: 'Speaking', done: 'Done', error: 'Stopped' };
type P = [x: number, y: number, z: number, light: number, size: number];
const TAU = Math.PI * 2;
/** A point of the ball for the i-th of n dots at t seconds. All places are between -1 and 1, z looks at the reader. */
const SHAPES: Record<OrbVerb, (i: number, n: number, t: number, r: readonly number[], level: number) => P> = {
  searching: (i, n, t) => { const rows = Math.max(7, Math.round(Math.sqrt(n / 1.7))), per = Math.ceil(n / rows), row = Math.floor(i / per), la = ((row + 0.5) / rows - 0.5) * Math.PI, lo = ((i % per) / per) * TAU + t * 0.5, x = Math.cos(la) * Math.sin(lo), z = Math.cos(la) * Math.cos(lo), beam = Math.sin(t * 1.5) * 0.9; return [x, Math.sin(la), z, 0.35 + 0.9 * Math.exp(-((x - beam) ** 2) * 26), 1 + Math.exp(-((x - beam) ** 2) * 26)]; },
  listening: (i, n, t, _r, level) => { const rows = Math.max(6, Math.round(Math.sqrt(n / 2.6))), per = Math.ceil(n / rows), row = Math.floor(i / per), la = ((row + 0.5) / rows - 0.5) * Math.PI, k = 1 + (0.05 + level * 0.16) * Math.sin(t * 4 - row * 0.9), lo = ((i % per) / per) * TAU + t * 0.25; return [Math.cos(la) * Math.sin(lo) * k, Math.sin(la) * 0.94, Math.cos(la) * Math.cos(lo) * k, 0.45 + 0.55 * Math.max(0, Math.sin(t * 4 - row * 0.9)), 1.15]; },
  planning: (i, n, t) => { const cols = 9, per = Math.ceil(n / cols), c = Math.floor(i / per), la = (((i % per) + 0.5) / per - 0.5) * Math.PI * 0.96, lo = (c / cols) * TAU + t * 0.7, on = Math.max(0, Math.cos(t * 1.4 - (i % per) * 0.35)); return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), 0.4 + on * 0.6, 1.15 + on * 0.5]; },
  composing: (i, n, t) => { const cols = Math.max(14, Math.round(Math.sqrt(n) * 1.35)), per = Math.ceil(n / cols), c = Math.floor(i / per), x = ((c + 0.5) / cols - 0.5) * 1.96, top = Math.sqrt(Math.max(0, 1 - x * x)), low = -top + top * (0.55 + 0.4 * Math.sin(t * 2.1 + x * 3.2)) * 1.5, k = ((i % per) + 0.5) / per; return [x, -top + (low + top) * k, 0.35 + 0.6 * (1 - k), 1 - k * 0.72, 0.95]; },
  connecting: (i, n, t, r) => { const la = Math.asin(r[i * 3] * 2 - 1), lo = r[i * 3 + 1] * TAU + t * 0.42, hit = Math.sin(t * 2 + r[i * 3 + 2] * 40); return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), hit > 0.75 ? 1.1 : 0.4, hit > 0.75 ? 1.9 : 1.1]; },
  working: (i, n, t, r) => { const a = r[i * 3] * TAU + t * (0.5 + r[i * 3 + 1] * 1.5), k = 0.32 + 0.66 * Math.abs(Math.sin(t * 0.7 + r[i * 3 + 2] * 9)), tilt = r[i * 3 + 2] * Math.PI; return [Math.cos(a) * k, Math.sin(a) * k * Math.cos(tilt), Math.sin(a) * k * Math.sin(tilt), 0.7 + 0.3 * r[i * 3 + 1], 1 + r[i * 3] * 0.9]; },
  solving: (i, n, t) => { const y = 1 - ((i + 0.5) / n) * 2, slice = Math.min(3, Math.floor((y + 1) * 2)), turn = Math.floor(t / 0.9), p = ease(((t / 0.9) % 1) * 1.5), a = i * 2.39996 + t * 0.2 + ((turn % 4 === slice ? p : 0) + Math.floor((turn + 3 - slice) / 4)) * (Math.PI / 2), k = Math.sqrt(1 - y * y); return [Math.sin(a) * k, y, Math.cos(a) * k, turn % 4 === slice ? 1 : 0.45, turn % 4 === slice ? 1.4 : 1.05]; },
  thinking: (i, n, t) => { const per = 3, count = Math.ceil(n / per), a = (Math.floor(i / per) / count) * TAU, k = 0.86 + 0.07 * Math.sin(a * 3 + t * 1.7) + 0.05 * Math.sin(a * 2 - t * 1.1), d = (i % per) * 0.052; return [Math.cos(a) * (k - d), Math.sin(a) * (k - d), 0.6, 0.55 + 0.45 * Math.max(0, Math.sin(a - t * 2)), 0.95]; },
  speaking: (i, n, t, _r, level) => { const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + t * 0.15, q = Math.sqrt(1 - y * y), x = Math.sin(a) * q, z = Math.cos(a) * q, w = Math.sin(Math.hypot(x, y) * 9 - t * 6), k = 1 + w * (0.035 + level * 0.12); return [x * k, y * k, z, 0.4 + 0.6 * Math.max(0, w), 1.05 + Math.max(0, w) * 0.4]; },
  done: (i, n, t) => { const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + t * 0.12, q = Math.sqrt(1 - y * y); return [Math.sin(a) * q, y, Math.cos(a) * q, 0.62, 1.05]; },
  error: (i, n, t, r) => { const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + t * 0.1, q = Math.sqrt(1 - y * y), j = Math.sin(t * 7) > 0.86 ? (r[i * 3] - 0.5) * 0.22 : 0; return [Math.sin(a) * q + j, y, Math.cos(a) * q, 0.75, 1.1]; },
};
export interface DotOrbProps {
  verb?: OrbVerb;
  size?: number;
  /** Loudness from 0 to 1, for listening and speaking. */ level?: number;
  /** The dots lean toward the pointer when it comes near. */ gravity?: boolean;
  /** Colors the dots from orange to violet. Otherwise they have the color of the text. */ color?: boolean;
  className?: string;
}
/** A ball of dots that moves the way the work does. */
export function DotOrb({ verb = 'thinking', size = 48, level = 0, gravity = true, color = false, className }: DotOrbProps) {
  const n = Math.round(Math.min(620, Math.max(54, size * (size < 40 ? 2.6 : 3.1)))),
    r = useRef<number[]>([]),
    was = useRef(verb), at = useRef(-9), clock = useRef(0),
    mouse = useRef({ x: 0, y: 0, on: 0, want: 0 }), loud = useRef(0);
  if (r.current.length !== n * 3) { const f = random(0.4137); r.current = Array.from({ length: n * 3 }, f); }
  const prev = useRef(verb);
  if (was.current !== verb) { prev.current = was.current; was.current = verb; at.current = clock.current; }
  const ref = useCanvas(({ ctx, w, h, t, dt, color: c, still }) => {
    clock.current = t;
    loud.current += (level - loud.current) * Math.min(1, dt * 12 || 1);
    const time = still ? 2.2 : t + 2, p = still ? 1 : ease((t - at.current) / 0.7), R = (Math.min(w, h) / 2) * 0.86, m = mouse.current, ink = verb === 'error' ? c('error') : c('current'), a1 = c('aura-1'), a3 = c('aura-3'), a6 = c('aura-6'), dot = Math.max(0.55, size / 92);
    m.on += (m.want - m.on) * Math.min(1, dt * 8);
    const spots: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      /* The scattered shapes need fewer dots than the closed ones. */
      const few = (v: OrbVerb) => (v === 'working' ? i % 5 === 0 : v === 'connecting' ? i % 4 === 0 : true);
      let [x, y, z, light, s] = SHAPES[verb](i, n, time, r.current, loud.current), on = few(verb) ? 1 : 0;
      if (p < 1) { const q = SHAPES[prev.current](i, n, time, r.current, loud.current); x = q[0] + (x - q[0]) * p; y = q[1] + (y - q[1]) * p; z = q[2] + (z - q[2]) * p; light = q[3] + (light - q[3]) * p; s = q[4] + (s - q[4]) * p; on = (few(prev.current) ? 1 - p : 0) + (few(verb) ? p : 0); }
      if (on <= 0) continue;
      let X = w / 2 + x * R, Y = h / 2 + y * R;
      if (m.on > 0.01) { const dx = m.x - X, dy = m.y - Y, d = Math.hypot(dx, dy), pull = m.on * Math.exp(-(d * d) / (R * R * 0.5)) * 0.5; X += dx * pull; Y += dy * pull; s *= 1 + pull * 0.9; light += pull * 0.6; }
      const depth = 0.22 + 0.78 * ((z + 1) / 2), k = Math.min(1, light * depth * on);
      if (color) { const g = (x + y + 2) / 4, q = g < 0.5 ? [a6, a3, g * 2] as const : [a3, a1, g * 2 - 1] as const; ctx.fillStyle = rgba([0, 1, 2].map((j) => Math.round(q[0][j] + (q[1][j] - q[0][j]) * q[2])) as unknown as typeof ink, Math.min(1, k + 0.12)); } else ctx.fillStyle = rgba(ink, k);
      ctx.beginPath(); ctx.arc(X, Y, dot * s * (0.62 + depth * 0.5), 0, TAU); ctx.fill();
      if (verb === 'connecting' && few(verb) && z > -0.1) spots.push([X, Y, k]);
    }
    if (verb === 'connecting') { ctx.lineWidth = Math.max(0.4, dot * 0.5); for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) { const d = Math.hypot(spots[i][0] - spots[j][0], spots[i][1] - spots[j][1]); if (d < R * 0.42) { ctx.strokeStyle = rgba(ink, (1 - d / (R * 0.42)) * 0.34 * p); ctx.beginPath(); ctx.moveTo(spots[i][0], spots[i][1]); ctx.lineTo(spots[j][0], spots[j][1]); ctx.stroke(); } } }
  });
  useEffect(() => {
    if (!gravity) return;
    const move = (e: PointerEvent) => { const c = ref.current; if (!c || e.pointerType === 'touch') return; const b = c.getBoundingClientRect(), k = c.offsetWidth / (b.width || 1), m = mouse.current; m.x = (e.clientX - b.left) * k; m.y = (e.clientY - b.top) * k; m.want = Math.hypot(m.x - size / 2, m.y - size / 2) < size * 1.15 ? 1 : 0; };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, [gravity, size, ref]);
  return <canvas ref={ref} aria-hidden className={cn('block shrink-0', className)} style={{ width: size, height: size }} />;
}
export interface ThinkingOrbProps extends DotOrbProps {
  /** Replaces the usual word, for example "Reading 4 files". */ label?: string;
  /** The orb and the words stand on a rounded panel. */ pill?: boolean;
}
/** An orb and what it means. */
export function ThinkingOrb({ verb = 'thinking', label, size = 40, pill = true, className, ...orb }: ThinkingOrbProps) {
  const live = verb !== 'done' && verb !== 'error';
  return (
    <span role="status" className={cn('inline-flex max-w-full items-center gap-3 text-g-ink', pill && 'rounded-g-full border border-g-line bg-g-surface py-1.5 pr-6 pl-2 shadow-g-1', className)}>
      <DotOrb verb={verb} size={size} {...orb} />
      <span className={cn('min-w-0 truncate text-g-body', live && 'g-shimmer', verb === 'error' && 'text-g-error')}>{label ?? WORD[verb]}</span>
    </span>
  );
}
