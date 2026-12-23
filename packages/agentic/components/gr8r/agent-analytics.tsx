'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { BarChart, ChartFrame, LineChart, SERIES, type DataColor, type Row } from '@/components/gr8r/chart';
import { MetricCard } from '@/components/gr8r/metric';
import { Segmented } from '@/components/gr8r/tabs';
import type { Agent } from '@/lib/gr8r/types';
import { cn, formatCost, formatDuration, formatNumber } from '@/lib/gr8r/utils';

interface Base {
  title?: string;
  loading?: boolean;
  className?: string;
}
function Bars({
  rows,
  format,
  color,
}: {
  rows: readonly { id: string; label: string; value: number; lead?: ReactNode; note?: string }[];
  format: (n: number) => string;
  color: DataColor;
}) {
  const max = Math.max(1e-9, ...rows.map((r) => r.value));
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.id} className="flex min-w-0 items-center gap-3">
          {r.lead}
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-baseline justify-between gap-3 text-g-body-sm">
              <span className="min-w-0 truncate text-g-ink" title={r.label}>
                {r.label}
              </span>
              <span className="shrink-0 font-medium text-g-ink tabular-nums">
                {format(r.value)}
                {r.note && <span className="ml-1.5 font-normal text-g-muted">{r.note}</span>}
              </span>
            </div>
            <span aria-hidden className="block h-2 bg-g-sunken">
              <span
                className={cn(
                  'block h-full min-w-px rounded-r-[4px] transition-[width] duration-(--g-duration-slow)',
                  SERIES.bg[color - 1],
                )}
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
export interface AgentPerformanceProps extends Base {
  data: readonly { agent: Agent; runs: number; /** 0 to 1 */ success: number; /** Milliseconds */ time: number }[];
}
/** Agents beside each other, by one measure at a time. */
export function AgentPerformance({ data, title = 'Agent performance', loading, className }: AgentPerformanceProps) {
  const [m, setM] = useState<'success' | 'runs' | 'time'>('success'),
    f = { success: (n: number) => `${Math.round(n * 100)}%`, runs: formatNumber, time: formatDuration }[m],
    rows = [...data].sort((a, b) => (m === 'time' ? a[m] - b[m] : b[m] - a[m]));
  return (
    <ChartFrame
      title={title}
      loading={loading}
      empty={!data.length}
      className={className}
      table={{
        head: ['Agent', 'Runs', 'Finished', 'Usual time'],
        rows: data.map((d) => [
          d.agent.name,
          formatNumber(d.runs),
          `${Math.round(d.success * 100)}%`,
          formatDuration(d.time),
        ]),
      }}
    >
      <Segmented
        size="sm"
        label="Compare by"
        value={m}
        onValueChange={setM}
        options={[
          { value: 'success', label: 'Finished' },
          { value: 'runs', label: 'Runs' },
          { value: 'time', label: 'Time' },
        ]}
        className="mb-4"
      />
      <Bars
        color={1}
        format={f}
        rows={rows.map((d) => ({
          id: d.agent.id,
          label: d.agent.name,
          value: d[m],
          lead: <AgentAvatar agent={d.agent} size={28} decorative />,
        }))}
      />
    </ChartFrame>
  );
}
export interface TokenUsageProps extends Base {
  data: readonly { label: string; input: number; output: number; cached?: number }[];
}
/** What went in, what came out, and what was read from the cache. */
export function TokenUsage({ data, title = 'Token usage', ...rest }: TokenUsageProps) {
  const cached = data.some((d) => d.cached),
    sum = data.reduce((n, d) => n + d.input + d.output + (d.cached ?? 0), 0);
  return (
    <BarChart
      stacked
      title={title}
      description={`${formatNumber(sum)} tokens in total`}
      data={data.map((d) => ({ label: d.label, input: d.input, output: d.output, cached: d.cached ?? 0 }) as Row)}
      series={[
        { key: 'input', label: 'Input' },
        { key: 'output', label: 'Output' },
        ...(cached ? [{ key: 'cached', label: 'From cache' }] : []),
      ]}
      {...rest}
    />
  );
}
export interface CostTrackingProps extends Base {
  data: readonly { label: string; cost: number }[];
  currency?: string;
  /** For the whole period. */ budget?: number;
}
/** What was spent so far, against the budget. */
export function CostTracking({ data, currency = 'USD', budget, title = 'Cost', ...rest }: CostTrackingProps) {
  const f = (n: number) => formatCost(n, currency);
  let n = 0;
  const rows = data.map((d) => ({ label: d.label, total: +(n += d.cost).toFixed(4) }) as Row);
  return (
    <LineChart
      title={title}
      description={
        budget
          ? `${f(n)} spent, ${n > budget ? `${f(n - budget)} over budget` : `${f(budget - n)} left`}`
          : `${f(n)} spent`
      }
      data={rows}
      series={[{ key: 'total', label: 'Spent so far', color: 1 }]}
      format={f}
      reference={budget ? { value: budget, label: 'Budget' } : undefined}
      {...rest}
    />
  );
}
export interface LatencyMonitoringProps extends Base {
  data: readonly { label: string; p50: number; p95: number }[];
  /** Milliseconds that should not be passed. */ limit?: number;
}
/** Half of all answers are faster than the lower line, 95 of 100 are faster than the upper one. */
export function LatencyMonitoring({ data, limit, title = 'Response time', ...rest }: LatencyMonitoringProps) {
  return (
    <LineChart
      title={title}
      description="Median and slowest 5%"
      data={data.map((d) => ({ ...d }) as Row)}
      series={[
        { key: 'p50', label: 'Median' },
        { key: 'p95', label: '95 of 100 faster' },
      ]}
      format={formatDuration}
      reference={limit ? { value: limit, label: 'Limit' } : undefined}
      {...rest}
    />
  );
}
export interface ExecutionAnalyticsProps extends Base {
  data: readonly { label: string; success: number; failed: number; cancelled?: number }[];
}
/** Runs over time and how they ended. */
export function ExecutionAnalytics({ data, title = 'Runs', loading, className }: ExecutionAnalyticsProps) {
  const t = useMemo(
      () =>
        data.reduce((a, d) => ({ ok: a.ok + d.success, bad: a.bad + d.failed, off: a.off + (d.cancelled ?? 0) }), {
          ok: 0,
          bad: 0,
          off: 0,
        }),
      [data],
    ),
    all = t.ok + t.bad + t.off;
  return (
    <div className={cn('@container grid min-w-0 gap-3', className)}>
      <div className="grid grid-cols-1 gap-3 @xs:grid-cols-3">
        <MetricCard label="Runs" value={all} loading={loading} />
        <MetricCard label="Finished" value={all ? `${Math.round((t.ok / all) * 100)}%` : '0%'} loading={loading} />
        <MetricCard label="Failed" value={t.bad} loading={loading} />
      </div>
      <BarChart
        stacked
        title={title}
        loading={loading}
        data={data.map(
          (d) => ({ label: d.label, success: d.success, failed: d.failed, cancelled: d.cancelled ?? 0 }) as Row,
        )}
        series={[
          { key: 'success', label: 'Finished', color: 3 },
          { key: 'failed', label: 'Failed', color: 2 },
          ...(t.off ? [{ key: 'cancelled', label: 'Cancelled', color: 4 as const }] : []),
        ]}
      />
    </div>
  );
}
export interface ModelComparisonProps extends Base {
  models: readonly { name: string; provider?: string; values: Readonly<Record<string, number>> }[];
  measures: readonly { key: string; label: string; format?: (n: number) => string; lessIsBetter?: boolean }[];
}
/** Your own measurements, model by model. The best value of each measure is marked. */
export function ModelComparison({
  models,
  measures,
  title = 'Models compared',
  loading,
  className,
}: ModelComparisonProps) {
  const cell = (m: (typeof models)[number], x: (typeof measures)[number]) =>
    m.values[x.key] === undefined ? 'No data' : (x.format ?? formatNumber)(m.values[x.key]);
  return (
    <ChartFrame
      title={title}
      loading={loading}
      empty={!models.length || !measures.length}
      className={className}
      table={{
        head: ['Model', ...measures.map((x) => x.label)],
        rows: models.map((m) => [m.name, ...measures.map((x) => cell(m, x))]),
      }}
    >
      <div className="grid gap-x-8 gap-y-6 @lg:grid-cols-2">
        {measures.map((x, i) => {
          const have = models.filter((m) => m.values[x.key] !== undefined),
            best = have.length ? (x.lessIsBetter ? Math.min : Math.max)(...have.map((m) => m.values[x.key])) : NaN;
          return (
            <section key={x.key} aria-label={x.label} className="min-w-0">
              <h4 className="mb-2.5 text-g-caption text-g-muted">
                {x.label}
                {x.lessIsBetter && ', less is better'}
              </h4>
              <Bars
                color={((i % 6) + 1) as DataColor}
                format={x.format ?? formatNumber}
                rows={have.map((m) => ({
                  id: m.name,
                  label: m.name,
                  value: m.values[x.key],
                  note: have.length > 1 && m.values[x.key] === best ? 'best' : undefined,
                }))}
              />
            </section>
          );
        })}
      </div>
    </ChartFrame>
  );
}
export interface ErrorDistributionProps extends Base {
  data: readonly { label: string; count: number }[];
}
/** Which errors happen most. */
export function ErrorDistribution({ data, title = 'Errors by cause', loading, className }: ErrorDistributionProps) {
  const l = [...data].sort((a, b) => b.count - a.count),
    sum = l.reduce((n, d) => n + d.count, 0);
  return (
    <ChartFrame
      title={title}
      description={sum ? `${formatNumber(sum)} errors` : undefined}
      loading={loading}
      empty={!sum}
      emptyText="No errors in this period"
      className={className}
      table={{
        head: ['Cause', 'Count', 'Share'],
        rows: l.map((d) => [d.label, formatNumber(d.count), `${Math.round((d.count / (sum || 1)) * 100)}%`]),
      }}
    >
      <Bars
        color={2}
        format={formatNumber}
        rows={l.map((d) => ({
          id: d.label,
          label: d.label,
          value: d.count,
          note: `${Math.round((d.count / sum) * 100)}%`,
        }))}
      />
    </ChartFrame>
  );
}
