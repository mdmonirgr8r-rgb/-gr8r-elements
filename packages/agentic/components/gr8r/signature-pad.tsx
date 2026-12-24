'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, IconButton } from '@/components/gr8r/button';
import { Icon } from '@/components/gr8r/icon';
import { Dropdown } from '@/components/gr8r/menu';
import { ease, random, rgba, useCanvas } from '@/lib/gr8r/canvas';
import { cn } from '@/lib/gr8r/utils';

/** Points between 0 and 1 of the width and height of the pad. */
export type Stroke = readonly (readonly [x: number, y: number])[];
export type Eraser = 'dust' | 'wipe' | 'dither' | 'melt' | 'rewind';
export interface SignaturePadProps {
  /** Who signs. */ name: string;
  /** For example "for Nordwind Energy". */ note?: string;
  /** A picture or an avatar beside the name. */ picture?: ReactNode;
  /** A signature that is already there. It is written when it appears. */ value?: readonly Stroke[];
  onChange?: (strokes: Stroke[]) => void;
  /** Called with the lines, or with the typed name. */ onSign: (signature: { strokes: Stroke[] } | { typed: string }) => void;
  signLabel?: string;
  eraser?: Eraser;
  className?: string;
}
const ERASERS: { id: Eraser; label: string }[] = [{ id: 'dust', label: 'Dust' }, { id: 'wipe', label: 'Wipe' }, { id: 'dither', label: 'Dither' }, { id: 'melt', label: 'Melt' }, { id: 'rewind', label: 'Rewind' }], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A place to sign by hand. Whoever cannot draw writes the name instead, and it counts the same. */
export function SignaturePad({ name, note, picture, value = [], onChange, onSign, signLabel = 'Sign', eraser: first = 'dust', className }: SignaturePadProps) {
  const lines = useRef<[number, number][][]>(value.map((s) => s.map((p) => [...p] as [number, number]))), [full, setFull] = useState(value.length > 0), [kind, setKind] = useState<Eraser>(first), [typing, setTyping] = useState(false), [typed, setTyped] = useState(''), [done, setDone] = useState(false), act = useRef<{ what: 'write' | Eraser | ''; from: number }>({ what: value.length ? 'write' : '', from: -1 }), pen = useRef<[number, number][] | null>(null), grain = useRef<number[]>([]);
  if (!grain.current.length) { const r = random(0.29); grain.current = Array.from({ length: 999 }, r); }
  useEffect(() => { setKind(first); }, [first]);
  const ref = useCanvas(({ ctx, w, h, t, color, still }) => {
    const a = act.current, ink = color('ink'); if (a.what && a.from < 0) a.from = t;
    const time = a.what ? (still ? 9 : t - a.from) : 0, all = lines.current, total = all.reduce((n, l) => n + l.length, 0), dots: [number, number, number][] = [];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(ink, 1);
    const stroke = (upTo: number) => { let k = 0; for (const l of all) { for (let i = 1; i < l.length; i++) { if (k + i > upTo) return; const p = l[i - 1], q = l[i], fast = Math.hypot((q[0] - p[0]) * w, (q[1] - p[1]) * h); ctx.lineWidth = Math.max(1.4, 3.1 - fast * 0.07); ctx.beginPath(); ctx.moveTo(p[0] * w, p[1] * h); ctx.lineTo(q[0] * w, q[1] * h); ctx.stroke(); } k += l.length; } };
    const finish = () => { lines.current = []; act.current = { what: '', from: -1 }; };
    if (!a.what) return stroke(1e9);
    if (a.what === 'write') { stroke(total * Math.min(1, time / 1.3)); if (time > 1.3) act.current = { what: '', from: -1 }; return; }
    if (a.what === 'rewind') { stroke(total * (1 - ease(time / 0.8))); if (time > 0.8) finish(); return; }
    if (a.what === 'wipe') { const x = ease(time / 0.6) * w * 1.1; ctx.save(); ctx.beginPath(); ctx.rect(x, 0, w, h); ctx.clip(); stroke(1e9); ctx.restore(); ctx.strokeStyle = rgba(color('accent'), Math.max(0, 1 - time / 0.6)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, h - 8); ctx.stroke(); if (time > 0.6) finish(); return; }
    /* The line becomes many small dots, and each one leaves in its own way. */
    for (const l of all) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], n = Math.max(2, Math.ceil(Math.hypot((q[0] - p[0]) * w, (q[1] - p[1]) * h) / 1.4)); for (let k = 0; k < n; k++) dots.push([(p[0] + ((q[0] - p[0]) * k) / n) * w, (p[1] + ((q[1] - p[1]) * k) / n) * h, dots.length]); }
    const long = a.what === 'dust' ? 1.7 : a.what === 'melt' ? 1.3 : 0.9;
    for (const [x, y, i] of dots) {
      const g = grain.current, r1 = g[i % 999], r2 = g[(i * 7 + 3) % 999], r3 = g[(i * 13 + 5) % 999];
      if (a.what === 'dither') { const cut = (BAYER[(Math.floor(x / 3) & 3) + (Math.floor(y / 3) & 3) * 4] + 0.5) / 16; if (time / long < cut * 0.85 + r1 * 0.1) { ctx.fillStyle = rgba(ink, 1); ctx.fillRect(Math.round(x / 3) * 3 - 1.3, Math.round(y / 3) * 3 - 1.3, 2.6, 2.6); } continue; }
      const start = a.what === 'dust' ? (x / w) * 0.75 + r1 * 0.15 : r1 * 0.25 + (y / h) * 0.1, p = Math.max(0, (time - start) / (long - 0.8)); if (p >= 1) continue;
      const X = a.what === 'dust' ? x + p * (18 + r2 * 60) + Math.sin(p * 5 + r3 * 6) * 9 * p : x + Math.sin(r2 * 9) * 2 * p, Y = a.what === 'dust' ? y - p * p * (30 + r3 * 70) + (r1 - 0.5) * 26 * p : y + p * p * (h * 0.9 + r2 * 60); ctx.fillStyle = rgba(ink, 1 - p); const s = p ? 1.7 - p * 0.7 : 2.5; ctx.fillRect(X - s / 2, Y - s / 2, s, s);
    }
    if (time > long) finish();
  });
  const at = (e: React.PointerEvent): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; }, tell = () => onChange?.(lines.current.map((l) => l.map((p) => [...p] as [number, number])));
  const erase = () => { act.current = { what: kind, from: -1 }; setFull(false); setDone(false); onChange?.([]); }, ready = typing ? typed.trim().length > 1 : full;
  return (
    <section aria-label={`Signature of ${name}`} className={cn('@container min-w-0 rounded-g-xl border border-g-line bg-g-surface p-1.5 text-g-ink shadow-g-1', className)}>
      <div className="relative h-44 overflow-hidden rounded-g-lg">
        <p className="absolute top-3 left-4 text-g-caption text-g-muted">{done ? 'Signed' : typing ? 'Write your full name' : 'Sign here'}</p>
        {typing ? (
          <input aria-label="Your full name" autoComplete="name" value={typed} onChange={(e) => { setTyped(e.target.value); setDone(false); }} className="absolute inset-x-8 bottom-10 h-12 bg-transparent text-g-h3 outline-none placeholder:text-g-faint" placeholder={name} />
        ) : (
          <>
            {!full && <p aria-hidden className="pointer-events-none absolute inset-x-0 top-[45%] animate-g-in text-center text-g-body-sm text-g-muted" style={{ animationDelay: value.length ? '1.7s' : undefined, animationFillMode: 'backwards' }}>Draw your signature</p>}
            <canvas ref={ref} role="img" aria-label={full ? `Signature of ${name}` : 'Empty field for a signature'} className={cn('absolute inset-0 size-full touch-none', !done && 'cursor-crosshair')}
              onPointerDown={(e) => { if (done) return; e.currentTarget.setPointerCapture(e.pointerId); if (act.current.what) { if (act.current.what !== 'write') lines.current = []; act.current = { what: '', from: -1 }; } pen.current = [at(e)]; lines.current.push(pen.current); }}
              onPointerMove={(e) => { const l = pen.current; if (!l) return; const p = at(e), q = l[l.length - 1]; /* A small part of the way each time gives a calm line. */ l.push([q[0] + (p[0] - q[0]) * 0.55, q[1] + (p[1] - q[1]) * 0.55]); if (l.length === 4) setFull(true); }}
              onPointerUp={() => { pen.current = null; tell(); }} onPointerCancel={() => { pen.current = null; }} />
          </>
        )}
        <span aria-hidden className="pointer-events-none absolute inset-x-4 bottom-8 flex items-end gap-2 text-g-caption text-g-muted"><Icon name="close" size={11} /><span className="mb-0.5 flex-1 border-b border-dashed border-g-line-strong" /></span>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-g-lg bg-g-sunken p-2 pl-3">
        <span className="flex min-w-0 flex-1 basis-36 items-center gap-2.5">{picture}<span className="min-w-0"><span className="block truncate text-g-label">{name}</span>{note && <span className="block truncate text-g-caption text-g-muted">{note}</span>}</span></span>
        <span className="flex flex-wrap items-center gap-1.5">
          <IconButton size="sm" icon={typing ? 'edit' : 'keyboard'} label={typing ? 'Draw it instead' : 'Write your name instead'} onClick={() => { setTyping(!typing); setDone(false); setFull(false); lines.current = []; act.current = { what: '', from: -1 }; }} />
          {!typing && <Dropdown label="How it is erased" items={ERASERS.map((x) => ({ label: x.label, checked: x.id === kind, onSelect: () => setKind(x.id) }))} trigger={<Button size="sm" variant="ghost" iconEnd="chevron-down" aria-label={`Eraser: ${ERASERS.find((x) => x.id === kind)?.label}`}>{ERASERS.find((x) => x.id === kind)?.label}</Button>} />}
          <Button size="sm" variant="secondary" disabled={typing ? !typed : !full} onClick={typing ? () => { setTyped(''); setDone(false); } : erase}>Erase</Button>
          <Button size="sm" variant="primary" icon={done ? 'check' : undefined} disabled={!ready || done} onClick={() => { setDone(true); onSign(typing ? { typed: typed.trim() } : { strokes: lines.current.map((l) => [...l]) }); }}>{done ? 'Signed' : signLabel}</Button>
        </span>
      </div>
    </section>
  );
}
