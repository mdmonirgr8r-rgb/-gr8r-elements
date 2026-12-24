'use client';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Segmented } from '@/components/gr8r/tabs';
import { Skeleton } from '@/components/gr8r/skeleton';
import { useSize } from '@/lib/gr8r/hooks';
import { cn, formatNumber } from '@/lib/gr8r/utils';

export type DataColor = 1 | 2 | 3 | 4 | 5 | 6;
export interface Series {
  key: string;
  label: string;
  /** Colors go in order, 1 to 6. Fix one when a series can be hidden, so that the others keep theirs. */ color?: DataColor;
}
export type Row = { label: string } & Record<string, string | number | null>;
/** Class names in full, so that Tailwind finds them. */
export const SERIES = {
  fill: ['fill-g-data-1', 'fill-g-data-2', 'fill-g-data-3', 'fill-g-data-4', 'fill-g-data-5', 'fill-g-data-6'],
  stroke: [
    'stroke-g-data-1',
    'stroke-g-data-2',
    'stroke-g-data-3',
    'stroke-g-data-4',
    'stroke-g-data-5',
    'stroke-g-data-6',
  ],
  bg: ['bg-g-data-1', 'bg-g-data-2', 'bg-g-data-3', 'bg-g-data-4', 'bg-g-data-5', 'bg-g-data-6'],
} as const;

export interface ChartFrameProps {
  title: string;
  description?: string;
  /** The same numbers as a table. */ table: { head: readonly string[]; rows: readonly (readonly string[])[] };
  legend?: readonly { label: string; color: DataColor; value?: string }[];
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}
/** Title, legend, and a switch between picture and table. All charts of the library stand in it. */
export function ChartFrame({
  title,
  description,
  table,
  legend,
  loading,
  empty,
  emptyText = 'No data in this period',
  actions,
  children,
  className,
}: ChartFrameProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart'),
    id = useId();
  return (
    <figure
      aria-labelledby={id}
      className={cn('g-panel @container min-w-0', className)}
    >
      <figcaption className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2 py-1 pr-1 pl-3">
        <div className="min-w-0 flex-1 basis-40">
          <p id={id} className="text-g-label break-words text-g-ink">
            {title}
          </p>
          {description && <p className="text-g-caption text-g-muted">{description}</p>}
        </div>
        {actions}
        {!loading && !empty && (
          <Segmented
            size="sm"
            label={`Show ${title} as`}
            value={view}
            onValueChange={setView}
            options={[
              { value: 'chart', label: 'Chart', icon: 'line-chart', iconOnly: true },
              { value: 'table', label: 'Table', icon: 'table', iconOnly: true },
            ]}
          />
        )}
      </figcaption>
      <div className="p-4">
      {loading ? (
        <Skeleton lines={5} label={`Loading ${title}`} />
      ) : empty ? (
        <p className="grid min-h-32 place-items-center text-g-body-sm text-g-muted">{emptyText}</p>
      ) : view === 'table' ? (
        <div
          tabIndex={0}
          role="group"
          aria-label={`${title}, table`}
          className="max-h-80 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
        >
          <table className="w-full text-left text-g-body-sm">
            <thead>
              <tr>
                {table.head.map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={cn(
                      'sticky top-0 border-b border-g-line bg-g-surface py-1.5 pr-3 text-g-caption font-medium text-g-muted',
                      i > 0 && 'text-right',
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r, k) => (
                <tr key={k} className="border-b border-g-line last:border-0">
                  {r.map((c, i) => (
                    <td key={i} className={cn('py-1.5 pr-3', i > 0 && 'text-right tabular-nums')}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {legend && legend.length > 1 && (
            <ul aria-label="Legend" className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {legend.map((l) => (
                <li key={l.label} className="flex min-w-0 items-center gap-1.5 text-g-caption text-g-muted">
                  <span aria-hidden className={cn('size-2.5 shrink-0 rounded-[3px]', SERIES.bg[l.color - 1])} />
                  <span className="truncate">{l.label}</span>
                  {l.value && <span className="font-medium text-g-ink tabular-nums">{l.value}</span>}
                </li>
              ))}
            </ul>
          )}
          {children}
        </>
      )}
      </div>
    </figure>
  );
}
/** Round steps from zero: 0, 25, 50 … */
export function ticks(max: number, count = 4) {
  if (!(max > 0)) return [0, 1];
  const raw = max / count,
    p = 10 ** Math.floor(Math.log10(raw)),
    step = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw)!;
  const out: number[] = [];
  for (let i = 0; i * step < max + step * 0.999; i++) out.push(+(i * step).toPrecision(12));
  return out;
}

export interface ChartProps {
  title: string;
  description?: string;
  /** One row for each position on the horizontal axis. `null` leaves a gap. */
  data: readonly Row[];
  series: readonly Series[];
  height?: number;
  format?: (n: number) => string;
  /** A dashed line with a name, for a limit or a target. */
  reference?: { value: number; label: string };
  loading?: boolean;
  emptyText?: string;
  actions?: ReactNode;
  className?: string;
}
function Plot({
  type,
  stacked = false,
  title,
  description,
  data,
  series,
  height = 220,
  format = formatNumber,
  reference,
  loading,
  emptyText,
  actions,
  className,
}: ChartProps & { type: 'line' | 'area' | 'bar'; stacked?: boolean }) {
  const uid = useId().replace(/[^\w]/g, '');
  const [ref, size] = useSize<HTMLDivElement>(),
    [at, setAt] = useState<number | null>(null),
    W = Math.max(160, size.width || 600),
    s = series.slice(0, 6).map((x, i) => ({ ...x, c: x.color ?? ((i + 1) as DataColor) }));
  const num = (r: Row, k: string) => (typeof r[k] === 'number' && Number.isFinite(r[k]) ? (r[k] as number) : null);
  const max = useMemo(
    () =>
      Math.max(
        reference?.value ?? 0,
        ...data.map((r) =>
          stacked
            ? s.reduce((n, x) => n + Math.max(0, num(r, x.key) ?? 0), 0)
            : Math.max(0, ...s.map((x) => num(r, x.key) ?? 0)),
        ),
      ),
    [data, series, stacked, reference],
  );
  const tk = ticks(max),
    top = tk[tk.length - 1],
    L = Math.max(28, Math.max(...tk.map((t) => format(t).length)) * 6.6 + 10),
    R = 10,
    T = 10,
    B = 24,
    iw = W - L - R,
    ih = height - T - B,
    y = (v: number) => T + ih - (Math.max(0, v) / top) * ih;
  const band = iw / Math.max(1, data.length),
    x = (i: number) =>
      type === 'bar' ? L + band * (i + 0.5) : L + (data.length === 1 ? iw / 2 : (iw * i) / (data.length - 1));
  const every = Math.max(
    1,
    Math.ceil(
      (Math.max(...data.map((r) => r.label.length), 1) * 6.6 + 14) /
        (type === 'bar' ? band : iw / Math.max(1, data.length - 1)),
    ),
  );
  const base = (i: number, k: number) =>
    stacked ? s.slice(0, k).reduce((n, z) => n + Math.max(0, num(data[i], z.key) ?? 0), 0) : 0;
  const path = (k: number) => {
    let d = '',
      open = false;
    data.forEach((r, i) => {
      const v = num(r, s[k].key);
      if (v === null) {
        open = false;
        return;
      }
      d += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v + base(i, k)).toFixed(1)}`;
      open = true;
    });
    return d;
  };
  const area = (k: number) => {
    const runs: number[][] = [[]];
    data.forEach((r, i) => (num(r, s[k].key) === null ? runs.push([]) : runs[runs.length - 1].push(i)));
    return runs
      .filter((r) => r.length > 1)
      .map(
        (r) =>
          `M${r.map((i) => `${x(i).toFixed(1)} ${y(num(data[i], s[k].key)! + base(i, k)).toFixed(1)}`).join('L')}L${[
            ...r,
          ]
            .reverse()
            .map((i) => `${x(i).toFixed(1)} ${y(base(i, k)).toFixed(1)}`)
            .join('L')}Z`,
      )
      .join('');
  };
  const bw = stacked ? Math.min(24, band * 0.7) : Math.min(24, (band * 0.76 - 2 * (s.length - 1)) / s.length);
  const bar = (i: number, k: number) => {
    const v = num(data[i], s[k].key);
    if (!v || v < 0) return null;
    const w = Math.max(1, bw),
      x0 = stacked ? x(i) - w / 2 : x(i) - (s.length * w + (s.length - 1) * 2) / 2 + k * (w + 2),
      b = base(i, k),
      y0 = y(b + v),
      topmost = !stacked || s.slice(k + 1).every((z) => !num(data[i], z.key)),
      y1 = y(b) - (stacked && b > 0 ? 2 : 0),
      h = Math.max(1, y1 - y0),
      r = topmost ? Math.min(4, w / 2, h) : 0;
    return `M${x0} ${y0 + h}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}H${x0 + w - r}Q${x0 + w} ${y0} ${x0 + w} ${y0 + r}V${y0 + h}Z`;
  };
  const near = (px: number) =>
    Math.max(
      0,
      Math.min(
        data.length - 1,
        type === 'bar' ? Math.floor((px - L) / band) : Math.round(((px - L) / iw) * (data.length - 1)),
      ),
    );
  const row = at === null ? null : data[at],
    val = (r: Row, k: string) => {
      const v = num(r, k);
      return v === null ? 'No data' : format(v);
    },
    words = row ? `${row.label}: ${s.map((z) => `${z.label} ${val(row, z.key)}`).join(', ')}` : '',
    tipLeft = at !== null && x(at) > W * 0.55;
  return (
    <ChartFrame
      title={title}
      description={description}
      loading={loading}
      empty={!data.length || !series.length}
      emptyText={emptyText}
      actions={actions}
      className={className}
      legend={s.map((z) => ({ label: z.label, color: z.c }))}
      table={{
        head: ['', ...series.map((z) => z.label)],
        rows: data.map((r) => [r.label, ...series.map((z) => val(r, z.key))]),
      }}
    >
      <div ref={ref} className="relative" style={{ height }}>
        <svg
          width={W}
          height={height}
          viewBox={`0 0 ${W} ${height}`}
          role="img"
          tabIndex={0}
          aria-label={`${title}. ${s.map((z) => z.label).join(', ')}, ${data[0]?.label} to ${data[data.length - 1]?.label}. Use the arrow keys to read the values.`}
          className="absolute inset-0 max-w-full touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
          onPointerMove={(e) => setAt(near(e.clientX - e.currentTarget.getBoundingClientRect().left))}
          onPointerDown={(e) => setAt(near(e.clientX - e.currentTarget.getBoundingClientRect().left))}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setAt(null);
          }}
          onBlur={() => setAt(null)}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (d) {
              e.preventDefault();
              setAt((i) => Math.max(0, Math.min(data.length - 1, (i ?? (d > 0 ? -1 : data.length)) + d)));
            } else if (e.key === 'Escape') setAt(null);
          }}
        >
          {tk.map((t) => (
            <g key={t}>
              <line
                x1={L}
                x2={W - R}
                y1={y(t)}
                y2={y(t)}
                className="stroke-g-grid"
                strokeWidth="1"
                shapeRendering="crispEdges"
              />
              <text x={L - 7} y={y(t) + 3.5} textAnchor="end" className="fill-g-muted text-[11px] tabular-nums">
                {format(t)}
              </text>
            </g>
          ))}
          {data.map((r, i) =>
            i % every === 0 ? (
              <text
                key={i}
                x={x(i)}
                y={height - 6}
                textAnchor={
                  type !== 'bar' && i === 0 ? 'start' : type !== 'bar' && i === data.length - 1 ? 'end' : 'middle'
                }
                className="fill-g-muted text-[11px]"
              >
                {r.label}
              </text>
            ) : null,
          )}
          <defs>
            <pattern id={`${uid}-weft`} width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="2.5" cy="2.5" r="0.85" fill="#fff" fillOpacity=".36" />
            </pattern>
            {s.map((z) => (
              <pattern key={z.key} id={`${uid}-dots-${z.c}`} width="5" height="5" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="0.95" className={SERIES.fill[z.c - 1]} fillOpacity=".5" />
              </pattern>
            ))}
          </defs>
          {type === 'bar' && at !== null && (
            <rect x={L + band * at} y={T} width={band} height={ih} className="fill-g-hover" />
          )}
          {type === 'bar' &&
            s.map((z, k) =>
              data.map((_, i) => {
                const d = bar(i, k);
                return d && <g key={`${z.key}${i}`} className={cn('animate-g-rise transition-opacity duration-(--g-duration-fast)', at !== null && at !== i && 'opacity-35')} style={{ transformOrigin: `0 ${T + ih}px`, animationDelay: `${i * 45}ms` }}><path d={d} className={SERIES.fill[z.c - 1]} /><path d={d} fill={`url(#${uid}-weft)`} /></g>;
              }),
            )}
          {type === 'area' &&
            s.map((z, k) => <path key={z.key} d={area(k)} fill={`url(#${uid}-dots-${z.c})`} className="animate-g-in" style={{ animationDuration: '900ms', animationDelay: '350ms', animationFillMode: 'backwards' }} />)}
          {type !== 'bar' && at !== null && (
            <line x1={x(at)} x2={x(at)} y1={T} y2={T + ih} className="stroke-g-line-strong" strokeWidth="1" />
          )}
          {reference && (
            <g>
              <line
                x1={L}
                x2={W - R}
                y1={y(reference.value)}
                y2={y(reference.value)}
                className="stroke-g-muted"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={W - R}
                y={y(reference.value) - (y(reference.value) < 24 ? -14 : 5)}
                textAnchor="end"
                className="fill-g-ink stroke-g-surface text-[11px]"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {reference.label} {format(reference.value)}
              </text>
            </g>
          )}
          {type !== 'bar' &&
            s.map((z, k) => (
              <g key={z.key}>
                <path
                  d={path(k)}
                  fill="none"
                  pathLength={1}
                  strokeDasharray="1 1"
                  className={cn(SERIES.stroke[z.c - 1], 'animate-g-draw')}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {data.map((r, i) => {
                  const v = num(r, z.key),
                    alone =
                      v !== null && num(data[i - 1] ?? r, z.key) === null && num(data[i + 1] ?? r, z.key) === null;
                  return v !== null && (i === at || alone || data.length === 1) ? (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={y(v + base(i, k))}
                      r="4.5"
                      className={cn(SERIES.fill[z.c - 1], 'stroke-g-surface')}
                      strokeWidth="2"
                    />
                  ) : null;
                })}
              </g>
            ))}
        </svg>
        {row && at !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-1 z-(--g-z-raised) max-w-[70%] rounded-g-md border border-g-line bg-g-surface px-2.5 py-2 text-g-caption shadow-g-2"
            style={tipLeft ? { right: W - x(at) + 12 } : { left: x(at) + 12 }}
          >
            <p className="font-medium text-g-ink">{row.label}</p>
            {s.map((z) => (
              <p key={z.key} className="flex items-center gap-1.5 text-g-muted">
                <span className={cn('size-2 shrink-0 rounded-[2px]', SERIES.bg[z.c - 1])} />
                <span className="min-w-0 truncate">{z.label}</span>
                <span className="ml-auto pl-3 font-medium text-g-ink tabular-nums">{val(row, z.key)}</span>
              </p>
            ))}
          </div>
        )}
        <span role="status" className="sr-only">
          {words}
        </span>
      </div>
    </ChartFrame>
  );
}
/** Change over time. */
export const LineChart = (p: ChartProps) => <Plot type="line" {...p} />;
export interface AreaChartProps extends ChartProps {
  /** Piles the series up, for parts of a whole. */ stacked?: boolean;
}
export const AreaChart = ({ stacked = true, ...p }: AreaChartProps) => <Plot type="area" stacked={stacked} {...p} />;
export interface BarChartProps extends ChartProps {
  stacked?: boolean;
}
/** Amounts side by side. */
export const BarChart = (p: BarChartProps) => <Plot type="bar" {...p} />;

export interface SparklineProps {
  values: readonly number[];
  /** What it shows, for screen readers. */ label: string;
  width?: number;
  height?: number;
  className?: string;
}
/** The course of a number, without axes. */
export function Sparkline({ values, label, width = 96, height = 28, className }: SparklineProps) {
  if (values.length < 2) return null;
  const lo = Math.min(...values),
    hi = Math.max(...values),
    p = values.map((v, i) => [
      2 + ((width - 8) * i) / (values.length - 1),
      3 + (height - 6) * (1 - (v - lo) / (hi - lo || 1)),
    ]),
    e = p[p.length - 1];
  return (
    <svg
      role="img"
      aria-label={label}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn('shrink-0 overflow-visible', className)}
    >
      <path
        d={`M${p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}`}
        fill="none"
        pathLength={1}
        strokeDasharray="1 1"
        className="animate-g-draw stroke-g-faint"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={e[0]} cy={e[1]} r="3" className="fill-g-accent" />
    </svg>
  );
}
