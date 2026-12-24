'use client';
import { useEffect, useRef, useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { IconButton } from '@/components/gr8r/button';
import { Icon, type IconName } from '@/components/gr8r/icon';
import type { Agent } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export type NoteKind = 'think' | 'read' | 'write' | 'tool' | 'wait' | 'error';
export interface ScoreNote { id: string; /** Milliseconds since the start. */ from: number; ms: number; kind: NoteKind; title: string; text?: string }
export interface RunScoreProps { title: string; description?: string; /** One line for each agent. */ voices: readonly { agent: Agent; notes: readonly ScoreNote[] }[]; /** Where the needle stands first, from 0 to 1. */ defaultAt?: number; className?: string }
const KIND: Record<NoteKind, { icon: IconName; label: string; bar: string; row: number }> = { think: { icon: 'brain', label: 'Thinks', bar: 'bg-g-data-1', row: 0 }, read: { icon: 'file-text', label: 'Reads', bar: 'bg-g-data-3', row: 1 }, tool: { icon: 'wrench', label: 'Uses a tool', bar: 'bg-g-data-2', row: 2 }, write: { icon: 'edit', label: 'Writes', bar: 'bg-g-data-5', row: 3 }, wait: { icon: 'clock', label: 'Waits', bar: 'bg-g-line-strong', row: 4 }, error: { icon: 'alert-triangle', label: 'Failed', bar: 'bg-g-error', row: 2 } };
/** A run written down like music. Every agent has its lines, every step is a note, and the needle plays it back. */
export function RunScore({ title, description, voices, defaultAt = 0.4, className }: RunScoreProps) {
  const total = Math.max(1, ...voices.flatMap((v) => v.notes.map((n) => n.from + n.ms))), [at, setAt] = useState(defaultAt * total), [play, setPlay] = useState(false), raf = useRef(0);
  useEffect(() => { if (!play) return; let last = 0; const f = (t: number) => { const d = last ? t - last : 0; last = t; setAt((a) => { const n = a + (d * total) / 9000; if (n >= total) { setPlay(false); return total; } return n; }); raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current); }, [play, total]);
  const pct = (n: number) => `${(n / total) * 100}%`, sounds = (n: ScoreNote) => at >= n.from && at <= n.from + n.ms;
  return (
    <section aria-label={title} className={cn('g-plate @container min-w-0 overflow-hidden text-g-ink', className)}>
      <header className="flex items-center gap-3 px-5 pt-4 pb-3"><div className="min-w-0 flex-1"><h3 className="text-g-label">{title}</h3>{description && <p className="mt-0.5 text-g-caption text-g-muted">{description}</p>}</div><span className="text-g-body-sm text-g-muted tabular-nums"><span className="text-g-ink">{formatDuration(at)}</span> of {formatDuration(total)}</span><IconButton icon={play ? 'pause' : 'play'} label={play ? 'Pause' : 'Play the run'} size="sm" variant="secondary" onClick={() => { if (!play && at >= total) setAt(0); setPlay(!play); }} /></header>
      <div className="relative border-y border-g-line bg-g-raised">
        <div className="relative ml-14 @lg:ml-36">
          <ul>{voices.map((v) => <li key={v.agent.id} className="relative h-23 border-b border-g-line last:border-0">
            <span className="absolute inset-y-0 -left-14 flex w-14 items-center gap-2.5 pl-4 @lg:-left-36 @lg:w-36"><AgentAvatar agent={v.agent} size={28} decorative /><span className="truncate text-g-body-sm font-medium @max-lg:sr-only">{v.agent.name}</span></span>
            {[0, 1, 2, 3, 4].map((k) => <span key={k} aria-hidden className="absolute inset-x-0 h-px bg-g-line" style={{ top: 14 + k * 16 }} />)}
            {v.notes.map((n) => { const on = sounds(n); return <button key={n.id} type="button" aria-label={`${v.agent.name}: ${n.title}, ${KIND[n.kind].label.toLowerCase()} for ${formatDuration(n.ms)}`} title={n.title} onClick={() => { setPlay(false); setAt(n.from + n.ms / 2); }} className="group/n absolute z-10 flex h-4 min-w-3 cursor-pointer items-center outline-none" style={{ left: pct(n.from), width: pct(n.ms), top: 6 + KIND[n.kind].row * 16 }}><span className={cn('block h-2.5 w-full origin-center rounded-g-full transition-[transform,opacity] duration-(--g-duration-fast) ease-g-out group-hover/n:scale-y-140 group-focus-visible/n:ring-2 group-focus-visible/n:ring-g-focus', KIND[n.kind].bar, on ? 'scale-y-140' : at < n.from ? 'opacity-35' : 'opacity-80')} /></button>; })}
          </li>)}</ul>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 z-20 w-px bg-g-ink" style={{ left: pct(at) }}><span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rotate-45 rounded-[1px] bg-g-ink" /></div>
        </div>
        <div className="relative ml-14 h-6 @lg:ml-36"><input type="range" aria-label="Place in the run" min={0} max={total} step={total / 100} value={at} aria-valuetext={formatDuration(at)} onChange={(e) => { setPlay(false); setAt(+e.target.value); }} className="g-scrub absolute inset-0 size-full" /></div>
      </div>
      <ul aria-label="At this moment" className="grid gap-x-6 gap-y-4 px-5 py-4 @md:grid-cols-2 @2xl:grid-cols-3">{voices.map((v) => { const n = v.notes.find(sounds); return <li key={v.agent.id} className="flex min-h-11 min-w-0 gap-2.5"><Icon name={n ? KIND[n.kind].icon : 'minus'} size={16} className={cn('mt-0.5 shrink-0', n?.kind === 'error' ? 'text-g-error' : 'text-g-muted')} /><p key={n?.id ?? 'none'} className="min-w-0 animate-g-in text-g-body-sm"><span className={n ? 'font-medium' : 'text-g-muted'}>{n ? n.title : `${v.agent.name} has nothing to do`}</span>{n?.text && <span className="block text-g-muted">{n.text}</span>}</p></li>; })}</ul>
    </section>
  );
}
