'use client';
import { useState } from 'react';
import { ChartFrame } from '@/components/gr8r/chart';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export interface HeatmapProps {
  title: string;
  description?: string;
  /** Names of the rows, for example days. */ rows: readonly string[];
  /** Names of the columns, for example hours. */ columns: readonly string[];
  /** values[row][column] */ values: readonly (readonly number[])[];
  format?: (n: number) => string;
  unit?: string;
  loading?: boolean;
  className?: string;
}
const STEP = ['bg-g-sunken', 'bg-g-data-1/20', 'bg-g-data-1/40', 'bg-g-data-1/65', 'bg-g-data-1'];
/** When agents work most. One color from light to strong. */
export function ActivityHeatmap({
  title,
  description,
  rows,
  columns,
  values,
  format = formatNumber,
  unit = 'runs',
  loading,
  className,
}: HeatmapProps) {
  const [at, setAt] = useState<[number, number] | null>(null),
    max = Math.max(1, ...values.flat()),
    step = (v: number) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4))),
    every = Math.max(1, Math.ceil(columns.length / 8)),
    txt = at ? `${rows[at[0]]}, ${columns[at[1]]}: ${format(values[at[0]]?.[at[1]] ?? 0)} ${unit}` : '';
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    setAt((p) => {
      const [r, c] = p ?? [0, 0];
      return p
        ? [Math.max(0, Math.min(rows.length - 1, r + d[0])), Math.max(0, Math.min(columns.length - 1, c + d[1]))]
        : [0, 0];
    });
  };
  return (
    <ChartFrame
      title={title}
      description={description}
      loading={loading}
      empty={!values.flat().some((v) => v > 0)}
      className={className}
      table={{
        head: ['', ...columns],
        rows: rows.map((r, i) => [r, ...columns.map((_, c) => format(values[i]?.[c] ?? 0))]),
      }}
    >
      <div
        tabIndex={0}
        role="img"
        aria-label={`${title}. ${rows.length} rows and ${columns.length} columns. Use the arrow keys to read the values.`}
        onKeyDown={key}
        onBlur={() => setAt(null)}
        onPointerLeave={() => setAt(null)}
        className="grid gap-[2px] rounded-g-xs outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-4 focus-visible:ring-offset-g-surface"
        style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {rows.map((r, i) => (
          <div key={r} className="contents">
            <span className="pr-2 text-g-caption leading-none text-g-muted" style={{ alignSelf: 'center' }}>
              {r}
            </span>
            {columns.map((c, k) => (
              <span
                key={c}
                onPointerEnter={() => setAt([i, k])}
                onPointerDown={() => setAt([i, k])}
                className={cn(
                  'h-5 rounded-[3px] @md:h-6',
                  STEP[step(values[i]?.[k] ?? 0)],
                  at?.[0] === i && at[1] === k && 'ring-2 ring-g-ink',
                )}
              />
            ))}
          </div>
        ))}
        <span />
        {columns.map((c, k) => (
          <span key={c} className="overflow-visible pt-1 text-[11px] whitespace-nowrap text-g-muted">
            {k % every === 0 ? c : ''}
          </span>
        ))}
      </div>
      <div className="mt-3 flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-g-caption text-g-muted">
        <span role="status" className="text-g-ink">
          {txt || <span className="text-g-muted">Point at a cell to read it</span>}
        </span>
        <span className="flex items-center gap-1">
          0
          {STEP.map((s) => (
            <span key={s} aria-hidden className={cn('size-3 rounded-[3px]', s)} />
          ))}
          {format(max)}
        </span>
      </div>
    </ChartFrame>
  );
}
