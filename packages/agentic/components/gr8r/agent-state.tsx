'use client';
import type { ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { Button } from '@/components/gr8r/button';
import { useElapsed } from '@/lib/gr8r/hooks';
import { STATUS, TONE, type Agent, type AgentStatus } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface AgentStateProps {
  agent?: Agent;
  /** The one sentence that matters now. */ children?: ReactNode;
  /** Second line. */ detail?: ReactNode;
  /** When this state began. Live states count from here. */ since?: number;
  duration?: number;
  actions?: ReactNode;
  className?: string;
}
function State({
  status,
  title,
  agent,
  children,
  detail,
  since,
  duration,
  actions,
  className,
}: AgentStateProps & { status: AgentStatus; title: string }) {
  const live = !!STATUS[status].live,
    ms = useElapsed(live && since !== undefined, since),
    time = duration ?? (since !== undefined && live ? ms : undefined);
  return (
    <div
      role={status === 'error' ? 'alert' : 'status'}
      className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-3.5', className)}
    >
      <div className="flex min-w-0 items-start gap-3">
        {agent ? (
          <AgentAvatar agent={agent} size={34} status={status} decorative />
        ) : (
          <StatusGlyph status={status} size="lg" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-g-label break-words text-g-ink">
            {agent && <span>{agent.name} </span>}
            <span className={agent ? TONE[STATUS[status].tone].text : undefined}>
              {agent ? title.toLowerCase() : title}
            </span>
          </p>
          {children && <div className="text-g-body-sm break-words text-g-ink">{children}</div>}
          {detail && <div className="mt-0.5 text-g-body-sm break-words text-g-muted">{detail}</div>}
        </div>
        {time !== undefined && (
          <span className="shrink-0 font-g-mono text-g-data text-g-faint tabular-nums">{formatDuration(time)}</span>
        )}
      </div>
      {actions && <div className="mt-3 flex flex-wrap gap-2 @xs:pl-[46px]">{actions}</div>}
    </div>
  );
}
export const AgentThinking = (p: AgentStateProps) => <State status="thinking" title="Is thinking" {...p} />;
export const AgentWorking = (p: AgentStateProps) => <State status="running" title="Is working" {...p} />;
export const AgentCompleted = (p: AgentStateProps) => <State status="success" title="Is done" {...p} />;
export interface AgentFailedProps extends AgentStateProps {
  onRetry?: () => void;
  retrying?: boolean;
}
/** Says what went wrong and offers the next step. Read aloud at once. */
export const AgentFailed = ({ onRetry, retrying, actions, ...p }: AgentFailedProps) => (
  <State
    status="error"
    title="Could not finish"
    actions={
      onRetry || actions ? (
        <>
          {onRetry && (
            <Button size="sm" icon="refresh" loading={retrying} onClick={onRetry}>
              Try again
            </Button>
          )}
          {actions}
        </>
      ) : undefined
    }
    {...p}
  />
);
export const AgentWaiting = (p: AgentStateProps) => <State status="waiting" title="Is waiting for you" {...p} />;
