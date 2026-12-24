'use client';
import { useState, type ReactNode } from 'react';
import { ChartFrame, SERIES, type DataColor } from '@/components/gr8r/chart';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export interface Slice {
  label: string;
  value: number;
  color?: DataColor;
}
export interface PieChartProps {
  title: string;
  description?: string;
  data: readonly Slice[];
  format?: (n: number) => string;
  size?: number;
  loading?: boolean;
  emptyText?: string;
  actions?: ReactNode;
  className?: string;
}
/** More than six parts cannot be told apart, so the smallest become "Other". */
const fold = (d: readonly Slice[]) => {
  const l = d.filter((x) => x.value > 0);
  if (l.length <= 6) return l;
  const keep = [...l].sort((a, b) => b.value - a.value).slice(0, 5);
  return [
    ...l.filter((x) => keep.includes(x)),
    { label: 'Other', value: l.filter((x) => !keep.includes(x)).reduce((n, x) => n + x.value, 0) },
  ];
};
function Round({
  hole,
  center,
  title,
  description,
  data,
  format = formatNumber,
  size = 168,
  ...rest
}: PieChartProps & { hole: number; center?: ReactNode }) {
  const [on, setOn] = useState<number | null>(null),
    l = fold(data).map((x, i) => ({ ...x, c: x.color ?? ((i + 1) as DataColor) })),
    sum = l.reduce((n, x) => n + x.value, 0) || 1,
    R = 50;
  let a = -Math.PI / 2;
  const pct = (v: number) => `${((v / sum) * 100).toFixed((v / sum) * 100 < 10 ? 1 : 0)}%`,
    pt = (r: number, t: number) => `${(r * Math.cos(t)).toFixed(3)} ${(r * Math.sin(t)).toFixed(3)}`;
  return (
    <ChartFrame
      title={title}
      description={description}
      empty={!l.length}
      table={{ head: ['', 'Amount', 'Share'], rows: data.map((x) => [x.label, format(x.value), pct(x.value)]) }}
      {...rest}
    >
      <div className="flex flex-col items-center gap-5 @sm:flex-row">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            viewBox="-52 -52 104 104"
            role="img"
            aria-label={`${title}: ${l.map((x) => `${x.label} ${pct(x.value)}`).join(', ')}`}
            className="size-full"
          >
            {l.map((x, i) => {
              const t = (x.value / sum) * Math.PI * 2,
                s = a,
                e = a + t,
                big = t > Math.PI ? 1 : 0;
              a = e;
              const d =
                l.length === 1
                  ? `M0 -${R}A${R} ${R} 0 1 1 -0.01 -${R}Z${hole ? `M0 -${hole}A${hole} ${hole} 0 1 0 -0.01 -${hole}Z` : ''}`
                  : `M${pt(R, s)}A${R} ${R} 0 ${big} 1 ${pt(R, e)}L${pt(hole, e)}${hole ? `A${hole} ${hole} 0 ${big} 0 ${pt(hole, s)}` : ''}Z`;
              return (
                <path
                  key={x.label}
                  d={d}
                  fillRule="evenodd"
                  onPointerEnter={() => setOn(i)}
                  onPointerLeave={() => setOn(null)}
                  className={cn(
                    SERIES.fill[x.c - 1],
                    'animate-g-in stroke-g-surface transition-[opacity,transform] duration-(--g-duration-base) ease-g-out',
                    on !== null && on !== i && 'opacity-35',
                  )}
                  strokeWidth="1.2"
                  style={{ animationDelay: `${i * 90}ms`, animationFillMode: 'backwards', animationDuration: '420ms', transform: on === i && l.length > 1 ? `translate(${(Math.sin((s + e) / 2) * 1.8).toFixed(2)}px, ${(-Math.cos((s + e) / 2) * 1.8).toFixed(2)}px)` : undefined }}
                  strokeLinejoin="round"
                />
              );
            })}
          </svg>
          {hole > 0 && (
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              {on !== null ? (
                <>
                  <span className="text-g-h5 text-g-ink">{pct(l[on].value)}</span>
                  <span className="mx-auto max-w-20 truncate text-g-caption text-g-muted">{l[on].label}</span>
                </>
              ) : (
                (center ?? (
                  <>
                    <span className="text-g-h5 text-g-ink">{format(sum)}</span>
                    <span className="text-g-caption text-g-muted">Total</span>
                  </>
                ))
              )}
            </div>
          )}
        </div>
        <ul aria-label="Parts" className="grid w-full min-w-0 gap-0.5">
          {l.map((x, i) => (
            <li
              key={x.label}
              onPointerEnter={() => setOn(i)}
              onPointerLeave={() => setOn(null)}
              className={cn(
                'flex min-w-0 items-center gap-2 rounded-g-xs px-1.5 py-1 text-g-body-sm',
                on === i && 'bg-g-hover',
              )}
            >
              <span aria-hidden className={cn('size-2.5 shrink-0 rounded-[3px]', SERIES.bg[x.c - 1])} />
              <span className="min-w-0 flex-1 break-words text-g-ink">{x.label}</span>
              <span className="shrink-0 text-g-muted tabular-nums">{format(x.value)}</span>
              <span className="w-12 shrink-0 text-right font-medium text-g-ink tabular-nums">{pct(x.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  );
}
export const PieChart = (p: PieChartProps) => <Round hole={0} {...p} />;
export interface DonutChartProps extends PieChartProps {
  /** Replaces the total in the middle. */ center?: ReactNode;
}
export const DonutChart = (p: DonutChartProps) => <Round hole={33} {...p} />;
