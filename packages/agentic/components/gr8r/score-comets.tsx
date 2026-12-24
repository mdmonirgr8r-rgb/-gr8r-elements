'use client';
import { useState } from 'react';
import { Segmented } from '@/components/gr8r/tabs';
import { cn } from '@/lib/gr8r/utils';

export interface ScoreCometsProps { title: string; description?: string; /** The oldest first. */ releases: readonly string[]; /** One line for each test, with a score from 0 to 100 for every release. */ tests: readonly { id: string; name: string; scores: readonly number[] }[]; /** The score a test needs. */ target?: number; defaultRelease?: number; className?: string }
type Show = 'all' | 'worse';
/** Every test is a comet: the head is its score now, the tail shows where it came from. */
export function ScoreComets({ title, description, releases, tests, target, defaultRelease, className }: ScoreCometsProps) {
  const last = releases.length - 1, [at, setAt] = useState(Math.min(last, Math.max(1, defaultRelease ?? last))), [show, setShow] = useState<Show>('all'), rows = tests.map((t) => ({ ...t, now: t.scores[at] ?? 0, was: t.scores[at - 1] ?? t.scores[at] ?? 0 })).map((t) => ({ ...t, d: t.now - t.was })).sort((a, b) => b.now - a.now), worse = rows.filter((r) => r.d < 0), list = show === 'worse' ? worse : rows, up = rows.filter((r) => r.d > 0).length, H = 32;
  return (
    <section aria-label={title} className={cn('g-plate @container min-w-0 text-g-ink', className)}>
      <header className="flex flex-wrap items-center gap-3 px-5 pt-4 pb-3"><div className="min-w-0 flex-1 basis-44"><h3 className="text-g-label">{title}</h3>{description && <p className="mt-0.5 text-g-caption text-g-muted">{description}</p>}</div><Segmented label="Tests" value={show} onValueChange={setShow} options={[{ value: 'all', label: 'All' }, { value: 'worse', label: `Worse, ${worse.length}` }]} /></header>
      <div className="px-5">
        <ul className="relative transition-[height] duration-(--g-duration-slow) ease-g-out motion-reduce:transition-none" style={{ height: Math.max(1, list.length) * H }}>
          {target !== undefined && list.length > 0 && <li aria-hidden className="pointer-events-none absolute inset-y-0 right-11 left-[calc(38%+12px)]"><span className="absolute -inset-y-1 border-l border-dashed border-g-line-strong" style={{ left: `${target}%` }} /></li>}
          {rows.map((r) => { const y = list.findIndex((l) => l.id === r.id), good = r.d >= 0, a = Math.min(r.now, r.was), w = Math.abs(r.d); return (
            <li key={r.id} aria-hidden={y < 0} className={cn('absolute inset-x-0 top-0 flex items-center gap-3 transition-[transform,opacity] duration-(--g-duration-slow) ease-g-out motion-reduce:transition-none', y < 0 && 'pointer-events-none opacity-0')} style={{ height: H, transform: `translateY(${Math.max(0, y) * H}px)` }}>
              <span className="w-[38%] truncate text-g-body-sm">{r.name}</span>
              <span className="relative h-full min-w-0 flex-1"><span className="absolute inset-x-0 top-1/2 h-px bg-g-line" />
                <span className="absolute top-1/2 h-[7px] -translate-y-1/2 rounded-g-full transition-[left,width] duration-500 ease-g-out motion-reduce:transition-none" style={{ left: `${a}%`, width: `${w}%`, background: `linear-gradient(${good ? 90 : 270}deg, transparent, var(--g-${good ? 'success' : 'error'}-bar))` }} />
                <span className={cn('absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-g-full ring-3 ring-g-surface transition-[left] duration-500 ease-g-out motion-reduce:transition-none', !r.d ? 'bg-g-muted' : good ? 'bg-g-success-bar' : 'bg-g-error-bar')} style={{ left: `${r.now}%` }} /></span>
              <span className="w-8 shrink-0 text-right text-g-body-sm font-medium tabular-nums">{r.now}<span className="sr-only">, {r.d ? `${Math.abs(r.d)} ${good ? 'better' : 'worse'}` : 'no change'}</span></span>
            </li>); })}
          {!list.length && <li className="grid h-full place-items-center text-g-body-sm text-g-muted">Nothing got worse in {releases[at]}</li>}
        </ul>
      </div>
      <footer className="mt-3 grid gap-3 border-t border-g-line px-5 py-4"><p aria-live="polite" className="text-g-body-sm text-g-muted"><span className="font-medium text-g-ink">{releases[at]}</span> against {releases[at - 1]}: {up} better, {worse.length} worse{target !== undefined && `, ${rows.filter((r) => r.now < target).length} below ${target}`}</p>
        <div className="flex items-center gap-1.5" role="group" aria-label="Release">{releases.map((r, i) => { const lost = tests.filter((t) => (t.scores[i] ?? 0) < (t.scores[i - 1] ?? 0)).length / tests.length; return i > 0 && <button key={r} type="button" aria-label={`Release ${r}`} aria-pressed={i === at} onClick={() => setAt(i)} className="group flex h-9 min-w-0 flex-1 cursor-pointer flex-col justify-end gap-px rounded-g-sm outline-none focus-visible:ring-2 focus-visible:ring-g-focus"><span className={cn('rounded-t-[3px] transition-opacity', i === at ? 'bg-g-success-bar' : 'bg-g-success-bar opacity-30 group-hover:opacity-60')} style={{ height: `${(1 - lost) * 100}%` }} /><span className={cn('rounded-b-[3px] transition-opacity', i === at ? 'bg-g-error-bar' : 'bg-g-error-bar opacity-30 group-hover:opacity-60')} style={{ height: `${lost * 100}%` }} /></button>; })}</div></footer>
    </section>
  );
}
