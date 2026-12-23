'use client';
import type { ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentStatus, StatusGlyph } from '@/components/gr8r/agent-status';
import { AgentTimeline } from '@/components/gr8r/agent-timeline';
import { Button, IconButton } from '@/components/gr8r/button';
import { Collapsible } from '@/components/gr8r/collapsible';
import { Progress } from '@/components/gr8r/progress';
import { useElapsed } from '@/lib/gr8r/hooks';
import { STATUS, type Agent, type AgentStatus as Status, type Step } from '@/lib/gr8r/types';
import { cn, formatDuration } from '@/lib/gr8r/utils';

export interface AgentExecutionCardProps {
  agent: Agent;
  title: string;
  status: Status;
  steps?: readonly Step[];
  /** What is happening right now, in a few words. */
  now?: string;
  /** Milliseconds, once it has ended. */
  duration?: number;
  /** When it started. The clock counts while the status is live. */
  startedAt?: number;
  /** Other facts, such as tokens or cost. */
  facts?: readonly { label: string; value: ReactNode }[];
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  /** Starts with the steps open. */
  defaultOpen?: boolean;
  className?: string;
}
const doneOf = (s: readonly Step[]) => s.filter((x) => x.status === 'success' || x.status === 'warning').length;
function Controls({
  status,
  onPause,
  onResume,
  onCancel,
  onRetry,
}: Pick<AgentExecutionCardProps, 'status' | 'onPause' | 'onResume' | 'onCancel' | 'onRetry'>) {
  const live = STATUS[status].live;
  return (
    <>
      {live && onPause && <IconButton size="sm" icon="pause" label="Pause" onClick={onPause} />}
      {status === 'paused' && onResume && <IconButton size="sm" icon="play" label="Continue" onClick={onResume} />}
      {(live || status === 'paused' || status === 'waiting') && onCancel && (
        <IconButton size="sm" icon="stop" label="Stop" onClick={onCancel} />
      )}
      {(status === 'error' || status === 'cancelled') && onRetry && (
        <Button size="sm" icon="refresh" onClick={onRetry}>
          Try again
        </Button>
      )}
    </>
  );
}
/** One run of one agent: what it is for, where it is, and how to stop it. */
export function AgentExecutionCard({
  agent,
  title,
  status,
  steps = [],
  now,
  duration,
  startedAt,
  facts,
  defaultOpen = false,
  className,
  ...act
}: AgentExecutionCardProps) {
  const live = !!STATUS[status].live,
    ms = useElapsed(live && startedAt !== undefined, startedAt),
    time = duration ?? (startedAt !== undefined ? ms : undefined),
    done = doneOf(steps);
  return (
    <article
      aria-label={title}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <AgentAvatar agent={agent} size={36} decorative />
          <div className="min-w-0 flex-1">
            <p className="text-g-caption break-words text-g-muted">{agent.name}</p>
            <h3 className="text-g-h6 break-words text-g-ink">{title}</h3>
          </div>
          <div className="flex shrink-0 items-center">
            <Controls status={status} {...act} />
          </div>
        </div>
        <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1" aria-live="polite">
          <AgentStatus status={status} />
          {now && live && <span className="min-w-0 truncate text-g-body-sm text-g-muted">{now}</span>}
          {time !== undefined && (
            <span className="ml-auto font-g-mono text-g-data text-g-faint tabular-nums">{formatDuration(time)}</span>
          )}
        </div>
        {steps.length > 0 && (
          <Progress
            bare
            size="sm"
            className="mt-3"
            label={`${title}, progress`}
            value={done}
            max={steps.length}
            valueText={`${done} of ${steps.length} steps`}
            tone={STATUS[status].tone === 'thinking' ? 'thinking' : STATUS[status].tone}
          />
        )}
      </div>
      {!!facts?.length && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-g-line px-4 py-3 @md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="text-g-caption text-g-muted">{f.label}</dt>
              <dd className="text-g-body-sm font-medium break-words text-g-ink tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {steps.length > 0 && (
        <Collapsible
          defaultOpen={defaultOpen}
          className="border-t border-g-line px-4 py-2.5"
          summary={
            <span className="text-g-body-sm text-g-muted">
              {done} of {steps.length} steps
            </span>
          }
        >
          <div className="pt-3 pb-1.5">
            <AgentTimeline steps={steps} />
          </div>
        </Collapsible>
      )}
    </article>
  );
}
export type CompactExecutionCardProps = Pick<
  AgentExecutionCardProps,
  'agent' | 'title' | 'status' | 'now' | 'duration' | 'startedAt' | 'onCancel' | 'onRetry' | 'className'
> & { onOpen?: () => void };
/** The same run in one row, for phones and long lists. */
export function CompactExecutionCard({
  agent,
  title,
  status,
  now,
  duration,
  startedAt,
  onOpen,
  className,
  ...act
}: CompactExecutionCardProps) {
  const live = !!STATUS[status].live,
    ms = useElapsed(live && startedAt !== undefined, startedAt),
    time = duration ?? (startedAt !== undefined ? ms : undefined);
  const body = (
    <>
      <AgentAvatar agent={agent} size={34} status={status} decorative />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-g-label text-g-ink">{title}</span>
        <span className="block truncate text-g-caption text-g-muted tabular-nums">
          {[live && now ? now : STATUS[status].label, time !== undefined && formatDuration(time)]
            .filter(Boolean)
            .join(', ')}
        </span>
      </span>
    </>
  );
  return (
    <article
      aria-label={title}
      className={cn('flex min-w-0 items-center gap-1 rounded-g-lg border border-g-line bg-g-surface p-2.5', className)}
    >
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-g-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
        >
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}
      <Controls status={status} {...act} />
    </article>
  );
}
export interface AgentTaskProps {
  title: string;
  status: Status;
  detail?: string;
  agent?: Agent;
  duration?: number;
  /** Smaller parts of the task. */ children?: ReactNode;
  className?: string;
}
export function AgentTask({ title, status, detail, agent, duration, children, className }: AgentTaskProps) {
  return (
    <div className={cn('flex min-w-0 gap-3', className)}>
      <StatusGlyph status={status} label={STATUS[status].label} />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-g-label break-words',
            status === 'cancelled' ? 'text-g-muted line-through' : 'text-g-ink',
          )}
        >
          {title}
        </p>
        {detail && <p className="text-g-body-sm break-words text-g-muted">{detail}</p>}
        {children && <div className="mt-2 grid gap-2">{children}</div>}
      </div>
      {duration !== undefined && (
        <span className="shrink-0 font-g-mono text-g-data text-g-faint tabular-nums">{formatDuration(duration)}</span>
      )}
      {agent && <AgentAvatar agent={agent} size={22} />}
    </div>
  );
}
export interface AgentProgressProps {
  steps: readonly Pick<Step, 'id' | 'title' | 'status'>[];
  label: string;
  className?: string;
}
/** One block for each step, so a run of 3 and a run of 30 look different at a glance. */
export function AgentProgress({ steps, label, className }: AgentProgressProps) {
  const done = doneOf(steps as Step[]),
    cur = steps.find((s) => STATUS[s.status].live) ?? steps.find((s) => s.status === 'waiting' || s.status === 'error');
  const color = (s: Status) =>
    ({
      idle: 'bg-g-line',
      success: 'bg-g-success',
      warning: 'bg-g-waiting',
      waiting: 'bg-g-waiting',
      error: 'bg-g-error',
      cancelled: 'bg-g-faint',
      paused: 'bg-g-faint',
      thinking: 'bg-g-thinking animate-g-pulse',
      running: 'bg-g-running animate-g-pulse',
      streaming: 'bg-g-running animate-g-pulse',
    })[s];
  return (
    <div className={cn('min-w-0', className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-g-caption">
        <span className="min-w-0 truncate text-g-ink">{cur?.title ?? label}</span>
        <span className="shrink-0 text-g-muted tabular-nums">
          {done} of {steps.length}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
        aria-valuetext={`${done} of ${steps.length} steps${cur ? `, now ${cur.title}` : ''}`}
        className="flex h-1.5 gap-0.5"
      >
        {steps.map((s) => (
          <span
            key={s.id}
            className={cn(
              'min-w-px flex-1 rounded-g-full transition-colors duration-(--g-duration-slow)',
              color(s.status),
            )}
          />
        ))}
      </div>
    </div>
  );
}
