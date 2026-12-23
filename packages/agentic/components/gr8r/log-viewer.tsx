'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/gr8r/button';
import { Input } from '@/components/gr8r/input';
import { Select } from '@/components/gr8r/select';
import { useVirtual } from '@/lib/gr8r/hooks';
import { cn, formatTime, stringify } from '@/lib/gr8r/utils';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export interface LogEntry {
  id: string | number;
  at: string | number;
  level: LogLevel;
  message: string;
  source?: string;
  data?: unknown;
}
export interface LogViewerProps {
  entries: readonly LogEntry[];
  title?: string;
  height?: number;
  /** Follows new lines until you scroll up. */ follow?: boolean;
  timeZone?: string;
  className?: string;
}
const COLOR: Record<LogLevel, string> = {
    debug: 'text-g-faint',
    info: 'text-g-running',
    warn: 'text-g-waiting',
    error: 'text-g-error',
  },
  ORDER: LogLevel[] = ['debug', 'info', 'warn', 'error'],
  ROW = 28;
/** Only the lines in view are drawn, so a hundred thousand entries scroll like ten. A line opens to its full text and data below the list. */
export function LogViewer({
  entries,
  title = 'Logs',
  height = 320,
  follow = true,
  timeZone,
  className,
}: LogViewerProps) {
  const [q, setQ] = useState(''),
    [min, setMin] = useState<LogLevel>('debug'),
    [sel, setSel] = useState<LogEntry | null>(null),
    query = useDeferredValue(q.toLowerCase()),
    box = useRef<HTMLDivElement>(null),
    stick = useRef(follow);
  const list = useMemo(
      () =>
        entries.filter(
          (e) =>
            ORDER.indexOf(e.level) >= ORDER.indexOf(min) &&
            (!query || `${e.message} ${e.source ?? ''}`.toLowerCase().includes(query)),
        ),
      [entries, min, query],
    ),
    v = useVirtual(list.length, ROW, height);
  useEffect(() => {
    const b = box.current;
    if (b && stick.current) b.scrollTop = b.scrollHeight;
  }, [list.length]);
  const step = (e: React.KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!d || !list.length) return;
    e.preventDefault();
    const i = sel ? list.indexOf(sel) : d > 0 ? -1 : list.length,
      n = Math.max(0, Math.min(list.length - 1, i + d)),
      b = box.current!;
    setSel(list[n]);
    stick.current = false;
    if (n * ROW < b.scrollTop) b.scrollTop = n * ROW;
    else if ((n + 1) * ROW > b.scrollTop + b.clientHeight) b.scrollTop = (n + 1) * ROW - b.clientHeight;
  };
  return (
    <section
      aria-label={title}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-g-line bg-g-raised p-2 pl-4">
        <h4 className="mr-auto text-g-label text-g-ink">
          {title} <span className="font-normal text-g-muted tabular-nums">{list.length.toLocaleString('en-US')}</span>
        </h4>
        <div className="flex w-full gap-2 @md:w-auto">
          <Input
            type="search"
            icon="search"
            aria-label={`Find in ${title}`}
            placeholder="Find"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-[30px] @md:w-44"
          />
          <Select
            size="sm"
            aria-label="Lowest level"
            value={min}
            onValueChange={(x) => setMin(x as LogLevel)}
            className="w-28 shrink-0"
            options={[
              { value: 'debug', label: 'All levels' },
              { value: 'info', label: 'Info up' },
              { value: 'warn', label: 'Warn up' },
              { value: 'error', label: 'Errors' },
            ]}
          />
        </div>
      </header>
      <div
        ref={box}
        tabIndex={0}
        role="listbox"
        aria-label={`${title}, ${list.length} entries`}
        aria-activedescendant={sel ? `log-${sel.id}` : undefined}
        onKeyDown={step}
        onScroll={(e) => {
          v.onScroll(e);
          const b = e.currentTarget;
          stick.current = follow && b.scrollHeight - b.scrollTop - b.clientHeight < ROW;
        }}
        style={{ height: list.length ? Math.min(height, list.length * ROW + 2) : undefined }}
        className="overflow-y-auto font-g-mono text-g-data outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
      >
        <div role="presentation" style={{ height: v.total, paddingTop: v.before }}>
          {list.slice(v.from, v.to).map((e) => (
            <div
              key={e.id}
              id={`log-${e.id}`}
              role="option"
              aria-selected={sel?.id === e.id}
              onClick={() => setSel(sel?.id === e.id ? null : e)}
              style={{ height: ROW }}
              className={cn(
                'flex cursor-pointer items-center gap-3 px-4 hover:bg-g-hover',
                sel?.id === e.id && 'bg-g-hover',
              )}
            >
              <span className="hidden shrink-0 text-g-faint @md:inline">{formatTime(e.at, timeZone)}</span>
              <span className={cn('w-10 shrink-0 font-medium', COLOR[e.level])}>{e.level}</span>
              {e.source && (
                <span className="hidden max-w-32 shrink-0 truncate text-g-muted @lg:inline">{e.source}</span>
              )}
              <span className="min-w-0 truncate text-g-ink">{e.message}</span>
            </div>
          ))}
        </div>
      </div>
      {!list.length && (
        <p className="px-4 py-8 text-center text-g-body-sm text-g-muted">
          {entries.length ? 'No line matches' : 'Nothing logged yet'}
        </p>
      )}
      {sel && (
        <div className="border-t border-g-line bg-g-raised p-4">
          <div className="flex items-center justify-between gap-3 text-g-caption text-g-muted">
            <span className="min-w-0 truncate font-g-mono">
              {formatTime(sel.at, timeZone)} {sel.source}
            </span>
            <Button size="sm" variant="ghost" onClick={() => setSel(null)}>
              Close
            </Button>
          </div>
          <pre
            tabIndex={0}
            aria-label="Whole entry"
            className="max-h-48 overflow-auto font-g-mono text-g-code break-words whitespace-pre-wrap text-g-ink outline-none"
          >
            {sel.message}
            {sel.data !== undefined && `\n\n${stringify(sel.data)}`}
          </pre>
        </div>
      )}
    </section>
  );
}
