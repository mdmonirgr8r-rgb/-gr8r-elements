'use client';
import { useMemo, useState } from 'react';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { Icon } from '@/components/gr8r/icon';
import { STATUS, TONE, type AgentStatus } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface Span {
  id: string;
  parent?: string;
  name: string;
  /** Milliseconds from the start of the run. */ start: number;
  duration: number;
  status: AgentStatus;
  kind?: string;
}
export interface ExecutionTraceProps {
  spans: readonly Span[];
  title?: string;
  onSelect?: (s: Span) => void;
  className?: string;
}
/** Where the time went. Each bar sits at its moment in the run; parts open and close. */
export function ExecutionTrace({ spans, title = 'Trace', onSelect, className }: ExecutionTraceProps) {
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set()),
    [sel, setSel] = useState('');
  const rows = useMemo(() => {
    const ids = new Set(spans.map((s) => s.id)),
      by = new Map<string, Span[]>();
    for (const s of spans) {
      const p = s.parent && ids.has(s.parent) ? s.parent : '';
      by.set(p, [...(by.get(p) ?? []), s]);
    }
    const out: { s: Span; level: number; kids: boolean }[] = [],
      seen = new Set<string>();
    const walk = (p: string, level: number) => {
      for (const s of [...(by.get(p) ?? [])].sort((a, b) => a.start - b.start)) {
        if (seen.has(s.id)) continue;
        seen.add(s.id);
        const kids = by.has(s.id);
        out.push({ s, level, kids });
        if (kids && !closed.has(s.id)) walk(s.id, level + 1);
      }
    };
    walk('', 0);
    return out;
  }, [spans, closed]);
  const total = Math.max(1, ...spans.map((s) => s.start + s.duration)),
    flip = (id: string) =>
      setClosed((c) => {
        const n = new Set(c);
        if (!n.delete(id)) n.add(id);
        return n;
      });
  if (!spans.length)
    return (
      <p className="rounded-g-lg border border-g-line py-8 text-center text-g-body-sm text-g-muted">
        No trace recorded
      </p>
    );
  return (
    <section
      aria-label={title}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex items-center justify-between gap-3 border-b border-g-line bg-g-raised px-4 py-2">
        <h4 className="min-w-0 truncate text-g-label text-g-ink">{title}</h4>
        <span className="shrink-0 font-g-mono text-g-data text-g-muted tabular-nums">{formatDuration(total)}</span>
      </header>
      <ul className="py-1.5">
        {rows.map(({ s, level, kids }) => (
          <li
            key={s.id}
            className={cn(
              'flex min-w-0 flex-col gap-1 px-3 py-1.5 hover:bg-g-hover @lg:grid @lg:grid-cols-[minmax(180px,2fr)_3fr_64px] @lg:items-center @lg:gap-3',
              sel === s.id && 'bg-g-hover',
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: Math.min(level, 6) * 14 }}>
              {kids ? (
                <button
                  type="button"
                  aria-label={`${closed.has(s.id) ? 'Open' : 'Close'} ${s.name}`}
                  aria-expanded={!closed.has(s.id)}
                  onClick={() => flip(s.id)}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-g-xs text-g-faint outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus"
                >
                  <Icon
                    name="chevron-right"
                    size={12}
                    className={cn(
                      'transition-transform duration-(--g-duration-fast)',
                      !closed.has(s.id) && 'rotate-90',
                    )}
                  />
                </button>
              ) : (
                <span className="w-6 shrink-0" />
              )}
              <StatusGlyph status={s.status} size="sm" label={STATUS[s.status].label} />
              <button
                type="button"
                aria-pressed={sel === s.id}
                onClick={() => {
                  setSel(sel === s.id ? '' : s.id);
                  onSelect?.(s);
                }}
                className="min-w-0 cursor-pointer truncate rounded-g-xs text-left font-g-mono text-g-data text-g-ink outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
                title={s.name}
              >
                {s.name}
              </button>
              <span className="ml-auto shrink-0 font-g-mono text-g-data text-g-muted tabular-nums @lg:hidden">
                {formatDuration(s.duration)}
              </span>
            </span>
            <span aria-hidden className="relative block h-2 rounded-g-xs bg-g-sunken @lg:h-3.5">
              <span
                className={cn('absolute inset-y-0 min-w-[3px] rounded-g-xs', TONE[STATUS[s.status].tone].solid)}
                style={{ left: `${Math.min(99, (s.start / total) * 100)}%`, width: `${(s.duration / total) * 100}%` }}
              />
            </span>
            <span className="hidden text-right font-g-mono text-g-data text-g-muted tabular-nums @lg:inline">
              {formatDuration(s.duration)}
            </span>
            {sel === s.id && (
              <span className="pl-6 text-g-caption text-g-muted @lg:col-span-3">
                Started after {formatDuration(s.start)}, {Math.round((s.duration / total) * 100)}% of the run
                {s.kind && `, ${s.kind}`}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
