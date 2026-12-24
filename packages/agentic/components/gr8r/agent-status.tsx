import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/components/gr8r/icon';
import { STATUS, TONE, type AgentStatus as Status } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface StatusGlyphProps {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
  /** Read aloud. Leave it out when the status is written beside it. */ label?: string;
  className?: string;
}
/** The mark for a state. It is the same in timelines, workflows, tool calls and tables: a color, a shape, and an open ring that turns while work goes on. */
export function StatusGlyph({ status, size = 'md', label, className }: StatusGlyphProps) {
  const s = STATUS[status],
    t = TONE[s.tone],
    px = { sm: 16, md: 22, lg: 28 }[size];
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-g-full',
        t.text,
        s.live ? 'bg-g-surface' : t.soft,
        className,
      )}
      style={{ width: px, height: px }}
    >
      {s.live && (
        <svg viewBox="0 0 24 24" className="absolute inset-0 size-full animate-g-spin" style={{ animationDuration: '1.6s' }}>
          {/* A ring of dots, the smallest member of the family of orbs. */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <circle key={i} cx={(12 + 10 * Math.cos((i / 10) * Math.PI * 2)).toFixed(2)} cy={(12 + 10 * Math.sin((i / 10) * Math.PI * 2)).toFixed(2)} r={(0.8 + i * 0.1).toFixed(2)} fill="currentColor" opacity={(0.18 + i * 0.09).toFixed(2)} />
          ))}
        </svg>
      )}
      {status === 'running' ? (
        <span className="rounded-g-full bg-current" style={{ width: px * 0.28, height: px * 0.28 }} />
      ) : (
        <Icon name={s.icon} size={Math.round(px * 0.55)} strokeWidth={2.2} />
      )}
    </span>
  );
}
export interface AgentStatusProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  status: Status;
  /** Replaces the usual word, for example "Reading 4 files". */ children?: ReactNode;
  size?: 'sm' | 'md';
}
/** State in words, with its mark. Changes are read aloud politely when `live` is set on a region around it. */
export function AgentStatus({ status, children, size = 'md', className, ...rest }: AgentStatusProps) {
  return (
    <span
      className={cn(
        'inline-flex min-w-0 items-center gap-1.5',
        size === 'sm' ? 'text-g-caption' : 'text-g-body-sm',
        TONE[STATUS[status].tone].text,
        className,
      )}
      {...rest}
    >
      <StatusGlyph status={status} size="sm" />
      <span className={cn('min-w-0 truncate font-medium', STATUS[status].live && 'g-shimmer')}>{children ?? STATUS[status].label}</span>
    </span>
  );
}
export interface AgentStatusCapsuleProps {
  status: Status;
  /** Name of the agent. */ name?: string;
  /** What it does right now. */ detail?: string;
  /** For example the running time. */ meta?: string;
  onClick?: () => void;
  className?: string;
}
/** One line for tight places: phone headers, tab bars, list rows. */
export function AgentStatusCapsule({ status, name, detail, meta, onClick, className }: AgentStatusCapsuleProps) {
  const s = STATUS[status],
    body = (
      <>
        <StatusGlyph status={status} size="sm" />
        {name && <span className="shrink-0 font-medium text-g-ink">{name}</span>}
        <span className={cn('min-w-0 truncate', name ? 'text-g-muted' : TONE[s.tone].text)}>{detail ?? s.label}</span>
        {meta && <span className="shrink-0 font-g-mono text-g-data text-g-faint tabular-nums">{meta}</span>}
      </>
    );
  const cls = cn(
    'inline-flex h-8 max-w-full items-center gap-2 rounded-g-full border border-g-line bg-g-surface pr-3 pl-2 text-g-body-sm',
    className,
  );
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        cls,
        'cursor-pointer outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:h-11',
      )}
    >
      {body}
    </button>
  ) : (
    <span className={cls}>{body}</span>
  );
}
export interface AgentBadgeProps {
  status: Status;
  children?: ReactNode;
  className?: string;
}
/** A tinted label for tables and cards. */
export function AgentBadge({ status, children, className }: AgentBadgeProps) {
  const s = STATUS[status],
    t = TONE[s.tone];
  return (
    <span
      className={cn(
        'inline-flex h-[22px] max-w-full items-center gap-1.5 rounded-g-sm px-1.5 text-g-caption font-medium',
        t.text,
        t.soft,
        className,
      )}
    >
      {s.live ? (
        <span className="size-1.5 shrink-0 animate-g-pulse rounded-g-full bg-current" />
      ) : (
        <Icon name={s.icon} size={12} strokeWidth={2.2} />
      )}
      <span className="truncate">{children ?? s.label}</span>
    </span>
  );
}
export interface AgentModelIndicatorProps {
  /** Any name. The library knows no providers. */ model: string;
  provider?: string;
  /** Share of the context window in use, 0 to 1. */ context?: number;
  className?: string;
}
export function AgentModelIndicator({ model, provider, context, className }: AgentModelIndicatorProps) {
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5 text-g-caption text-g-muted', className)}>
      <Icon name="cpu" size={13} className="text-g-faint" />
      <span className="min-w-0 truncate font-g-mono text-g-data text-g-ink">{model}</span>
      {provider && <span className="shrink-0">{provider}</span>}
      {context !== undefined && <span className="shrink-0 tabular-nums">{Math.round(context * 100)}% full</span>}
    </span>
  );
}
