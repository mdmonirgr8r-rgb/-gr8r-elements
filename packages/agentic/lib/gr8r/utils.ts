import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** Tells the class merger about the Gr8r scales, so that a text size and a text color can stand side by side. */
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'g-display',
            'g-h1',
            'g-h2',
            'g-h3',
            'g-h4',
            'g-h5',
            'g-h6',
            'g-body-lg',
            'g-body',
            'g-body-sm',
            'g-label',
            'g-caption',
            'g-input',
            'g-code',
            'g-data',
          ],
        },
      ],
      rounded: [{ rounded: ['g-xs', 'g-sm', 'g-md', 'g-lg', 'g-xl', 'g-full'] }],
      shadow: [{ shadow: ['g-1', 'g-2', 'g-3'] }],
    },
  },
});
export const cn = (...v: ClassValue[]) => merge(clsx(v));

/** The Radix prop `asChild`, to be spread. Written out, the shadcn command would change it for projects that use Base UI, and these components need Radix. */
export const slot = { asChild: true } as const;

/** 950 ms, 4.2 s, 3 m 05 s */
export function formatDuration(ms: number) {
  if (!Number.isFinite(ms)) return '';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s < 10 ? s.toFixed(1) : Math.round(s)} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} m ${String(Math.round(s % 60)).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} m`;
}
/** 9,120 stays whole, larger numbers get short: 12.4K, 3.1M */
export const formatNumber = (n: number) =>
  Math.abs(n) < 10_000
    ? n.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const formatCost = (n: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: Math.abs(n) < 1 ? 4 : 2,
  }).format(n);
/** The same time on the server and in the browser, so that a page does not change while it loads. */
export const formatTime = (t: string | number | Date, timeZone = 'UTC') =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone }).format(
    new Date(t),
  );
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => [...w][0]?.toUpperCase() ?? '')
    .join('');
/** Text for a value of any shape. Never throws, also not for circular objects or big integers. */
export function stringify(value: unknown, space = 2): string {
  if (typeof value === 'string') return value;
  const seen = new WeakSet<object>();
  try {
    return (
      JSON.stringify(
        value,
        (_k, v) => {
          if (typeof v === 'bigint') return `${v}n`;
          if (v && typeof v === 'object') {
            if (seen.has(v)) return '[Circular]';
            seen.add(v);
          }
          return v;
        },
        space,
      ) ?? String(value)
    );
  } catch {
    return String(value);
  }
}
