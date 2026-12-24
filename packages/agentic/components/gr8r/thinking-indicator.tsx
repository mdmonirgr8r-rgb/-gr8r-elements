'use client';
import type { ReactNode } from 'react';
import { Collapsible } from '@/components/gr8r/collapsible';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { DotOrb, type OrbVerb } from '@/components/gr8r/dot-orb';
import { useElapsed } from '@/lib/gr8r/hooks';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface ThinkingIndicatorProps {
  /** What it does. The dots move in another way for each. */ verb?: OrbVerb;
  /** Say what is going on when you know it. */ label?: string;
  /** When it began. Shows the time after three seconds. */ since?: number;
  className?: string;
}
export function ThinkingIndicator({ label = 'Thinking', verb = 'thinking', since, className }: ThinkingIndicatorProps) {
  const ms = useElapsed(since !== undefined, since);
  return (
    <div role="status" className={cn('flex min-w-0 items-center gap-2.5 text-g-body-sm text-g-ink', className)}>
      <DotOrb verb={verb} size={28} />
      <span className="g-shimmer min-w-0 truncate">{label}</span>
      {ms > 3000 && (
        <span aria-hidden className="font-g-mono text-g-data text-g-faint tabular-nums">
          {formatDuration(Math.floor(ms / 1000) * 1000)}
        </span>
      )}
    </div>
  );
}
export interface ReasoningSummaryProps {
  /** A summary that your model or system provides. Never invent one. */ children: ReactNode;
  duration?: number;
  thinking?: boolean;
  defaultOpen?: boolean;
  className?: string;
}
/** The short version of how an answer came about, closed until someone asks. */
export function ReasoningSummary({
  children,
  duration,
  thinking = false,
  defaultOpen = false,
  className,
}: ReasoningSummaryProps) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      className={className}
      summary={
        <span className="flex items-center gap-2 text-g-body-sm text-g-muted">
          {thinking && <StatusGlyph status="thinking" size="sm" />}
          {thinking ? 'Thinking' : duration !== undefined ? `Thought for ${formatDuration(duration)}` : 'Reasoning'}
        </span>
      }
    >
      <div className="mt-2 border-l-2 border-g-line pl-3.5 text-g-body-sm break-words whitespace-pre-wrap text-g-muted">
        {children}
      </div>
    </Collapsible>
  );
}
