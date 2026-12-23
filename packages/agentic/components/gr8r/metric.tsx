'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Sparkline } from '@/components/gr8r/chart';
import { Icon } from '@/components/gr8r/icon';
import { Progress } from '@/components/gr8r/progress';
import { useReducedMotion } from '@/lib/gr8r/hooks';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export interface NumberRollProps {
  value: number;
  format?: (n: number) => string;
  /** Milliseconds */ duration?: number;
  className?: string;
}
/** Counts from the old number to the new one. The first number stands still. */
export function NumberRoll({ value, format = formatNumber, duration = 500, className }: NumberRollProps) {
  const still = useReducedMotion(),
    [now, set] = useState(value),
    at = useRef(value);
  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    if (still) {
      at.current = value;
      set(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / duration)),
        e = 1 - (1 - p) ** 3;
      at.current = p === 1 ? value : from + (value - from) * e;
      set(at.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, still]);
  return (
    <span className={cn('tabular-nums', className)}>
      <span aria-hidden>{format(Number.isInteger(value) ? Math.round(now) : now)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
export interface MetricCardProps {
  label: string;
  value: number | string;
  format?: (n: number) => string;
  /** Change against an earlier time: 0.12 is 12% more. */ change?: number;
  /** What it is compared with. */ against?: string;
  /** For errors, cost and waiting time less is better. */ lessIsBetter?: boolean;
  trend?: readonly number[];
  loading?: boolean;
  className?: string;
}
export function MetricCard({
  label,
  value,
  format = formatNumber,
  change,
  against = 'last week',
  lessIsBetter = false,
  trend,
  loading,
  className,
}: MetricCardProps) {
  const good = change === undefined || Math.abs(change) < 0.0005 ? null : change > 0 !== lessIsBetter;
  return (
    <div className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <p className="text-g-body-sm break-words text-g-muted">{label}</p>
      {loading ? (
        <div
          role="status"
          aria-label={`Loading ${label}`}
          className="mt-2 h-8 w-24 animate-g-pulse rounded-g-xs bg-g-hover"
        />
      ) : (
        <div className="mt-1 flex min-w-0 items-end justify-between gap-3">
          <p className="min-w-0 text-g-h3 break-words text-g-ink">
            {typeof value === 'number' ? <NumberRoll value={value} format={format} /> : value}
          </p>
          {trend && <Sparkline values={trend} label={`${label}, course`} className="hidden @[180px]:block" />}
        </div>
      )}
      {change !== undefined && !loading && (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-g-caption text-g-muted">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-medium tabular-nums',
              good === null ? 'text-g-muted' : good ? 'text-g-success' : 'text-g-error',
            )}
          >
            {good !== null && (
              <Icon name={change > 0 ? 'arrow-up' : 'arrow-down'} size={12} label={change > 0 ? 'Up' : 'Down'} />
            )}
            {Math.abs(change * 100).toFixed(Math.abs(change) < 0.1 ? 1 : 0)}%
          </span>
          against {against}
        </p>
      )}
    </div>
  );
}
export interface KpiCardProps {
  label: string;
  value: number;
  target: number;
  format?: (n: number) => string;
  lessIsBetter?: boolean;
  note?: ReactNode;
  className?: string;
}
/** A number and the goal it should reach. */
export function KpiCard({
  label,
  value,
  target,
  format = formatNumber,
  lessIsBetter = false,
  note,
  className,
}: KpiCardProps) {
  const ok = lessIsBetter ? value <= target : value >= target;
  return (
    <div className={cn('min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-g-body-sm break-words text-g-muted">{label}</p>
        <span
          className={cn(
            'flex shrink-0 items-center gap-1 text-g-caption font-medium',
            ok ? 'text-g-success' : 'text-g-waiting',
          )}
        >
          <Icon name={ok ? 'circle-check' : 'alert-triangle'} size={13} />
          {ok ? 'On target' : 'Off target'}
        </span>
      </div>
      <p className="mt-1 text-g-h3 text-g-ink">
        <NumberRoll value={value} format={format} />
      </p>
      <Progress
        bare
        size="sm"
        className="mt-3"
        label={`${label} against target`}
        value={value}
        max={target}
        valueText={`${format(value)}, target ${format(target)}`}
        tone={ok ? 'success' : 'waiting'}
      />
      <p className="mt-1.5 text-g-caption text-g-muted tabular-nums">
        Target {lessIsBetter ? 'at most ' : ''}
        {format(target)}
        {note && <>, {note}</>}
      </p>
    </div>
  );
}
