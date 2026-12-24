import { TONE, type Tone } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface ProgressProps {
  /** 0 to `max`. Leave it out when the end is not known. */ value?: number;
  max?: number;
  label: string;
  /** Text at the end, for example "4 of 9". */ valueText?: string;
  /** Hides the text and keeps the name for screen readers. */ bare?: boolean;
  tone?: Tone | 'accent';
  size?: 'sm' | 'md';
  className?: string;
}
export function Progress({
  value,
  max = 100,
  label,
  valueText,
  bare = false,
  tone = 'accent',
  size = 'md',
  className,
}: ProgressProps) {
  const p = value === undefined ? undefined : Math.min(100, Math.max(0, (value / (max || 1)) * 100)),
    text = valueText ?? (p === undefined ? '' : `${Math.round(p)}%`);
  return (
    <div className={cn('min-w-0', className)}>
      {!bare && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-g-caption">
          <span className="min-w-0 truncate text-g-ink">{label}</span>
          <span className="shrink-0 text-g-muted tabular-nums">{text}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={p === undefined ? undefined : Math.round(p)}
        aria-valuetext={text || 'In progress'}
        className={cn('overflow-hidden rounded-g-full', size === 'sm' ? 'h-1 bg-g-line' : 'h-1.5 bg-[radial-gradient(circle,var(--g-line-strong)_0.9px,transparent_1.2px)] bg-size-[6px_6px] bg-center')}
      >
        <div
          className={cn(
            'h-full rounded-g-full transition-[width] duration-(--g-duration-slow) ease-g-out origin-left',
            tone === 'accent' ? 'bg-g-accent' : TONE[tone].solid,
            p === undefined ? 'w-1/3 animate-g-sweep' : 'animate-g-grow',
          )}
          style={p === undefined ? undefined : { width: `${p}%` }}
        />
      </div>
    </div>
  );
}
