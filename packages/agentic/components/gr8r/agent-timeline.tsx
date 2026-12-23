'use client';
import { useState, type ReactNode } from 'react';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { Collapsible } from '@/components/gr8r/collapsible';
import { STATUS, TONE, type AgentStatus, type Step } from '@/lib/gr8r/types';
import { cn, formatDuration, formatTime } from '@/lib/gr8r/utils';

export interface AgentTimelineProps {
  steps: readonly Step[];
  /** `comfortable` shows details, `compact` one line for each step. */
  density?: 'comfortable' | 'compact';
  /** More for a step, shown when it is opened. */
  renderDetail?: (step: Step) => ReactNode;
  /** Id of the step that is marked. */
  selected?: string;
  onSelect?: (step: Step) => void;
  /** Longer runs start folded: finished steps in the middle become one line. */
  foldFrom?: number;
  /** Time zone of the clock times. */
  timeZone?: string;
  label?: string;
  className?: string;
}
const settled = (s: AgentStatus) => s === 'success' || s === 'cancelled';
/** What an agent did, step by step. The line fills as steps finish, and its color says how the last one went. */
export function AgentTimeline({
  steps,
  density = 'comfortable',
  renderDetail,
  selected,
  onSelect,
  foldFrom = 12,
  timeZone,
  label = 'Steps',
  className,
}: AgentTimelineProps) {
  const [all, setAll] = useState(false),
    open = steps.findIndex((s) => !settled(s.status) || s.id === selected),
    end = Math.min(open < 0 ? steps.length : open, steps.length - 2);
  /* The first two steps, the last two and everything that is not finished always stay visible. */
  const hidden = !all && steps.length >= foldFrom && end - 2 > 2 ? end - 2 : 0;
  const row = (s: Step, last: boolean) => {
    const extra =
        renderDetail?.(s) ??
        (s.children?.length ? (
          <AgentTimeline steps={s.children} density="compact" timeZone={timeZone} label={`Inside ${s.title}`} />
        ) : null),
      compact = density === 'compact';
    const head = (
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <span
          className={cn(
            'min-w-0 flex-1 basis-40 text-g-body-sm font-medium break-words',
            s.status === 'idle' ? 'text-g-muted' : 'text-g-ink',
          )}
        >
          {s.title}
          <span className="sr-only">, {STATUS[s.status].label}</span>
        </span>
        <span className="flex shrink-0 gap-3 font-g-mono text-g-data text-g-faint tabular-nums">
          {s.duration !== undefined && <span>{formatDuration(s.duration)}</span>}
          {s.at !== undefined && !compact && (
            <time dateTime={new Date(s.at).toISOString()} className="hidden @md:inline">
              {formatTime(s.at, timeZone)}
            </time>
          )}
        </span>
      </span>
    );
    const sub = !compact && (s.agent || s.detail) && (
      <span className="mt-0.5 block text-g-body-sm break-words text-g-muted">
        {s.agent && <span className={s.status === 'idle' ? undefined : 'text-g-ink'}>{s.agent}</span>}
        {s.agent && s.detail && ', '}
        {s.detail}
      </span>
    );
    return (
      <li key={s.id} aria-current={STATUS[s.status].live ? 'step' : undefined} className="relative flex min-w-0 gap-3">
        {!last && (
          <span
            aria-hidden
            className={cn(
              'absolute w-0.5 rounded-g-full',
              compact ? 'top-[18px] -bottom-[1px] left-[7px]' : 'top-[25px] -bottom-[1px] left-[10px]',
              settled(s.status) || s.status === 'warning' ? TONE[STATUS[s.status].tone].solid : 'bg-g-line',
              settled(s.status) && 'opacity-35',
            )}
          />
        )}
        <StatusGlyph status={s.status} size={compact ? 'sm' : 'md'} className={compact ? 'mt-0.5' : undefined} />
        <div className={cn('min-w-0 flex-1', compact ? 'pb-2.5' : 'pb-5', last && 'pb-0')}>
          {extra ? (
            <Collapsible
              summary={
                <>
                  {head}
                  {sub}
                </>
              }
              defaultOpen={s.status === 'error'}
            >
              <div className="pt-2.5">{extra}</div>
            </Collapsible>
          ) : onSelect ? (
            <button
              type="button"
              aria-pressed={selected === s.id}
              onClick={() => onSelect(s)}
              className={cn(
                '-mx-1.5 block w-[calc(100%+12px)] cursor-pointer rounded-g-sm px-1.5 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus',
                selected === s.id && 'bg-g-hover',
              )}
            >
              {head}
            </button>
          ) : (
            head
          )}
          {!extra && sub}
        </div>
      </li>
    );
  };
  return (
    <ol aria-label={label} className={cn('@container min-w-0', className)}>
      {steps.map((s, i) =>
        hidden > 0 && i >= 2 && i < end ? (
          i === 2 ? (
            <li key="more" className="flex gap-3 pb-4">
              <span aria-hidden className="grid w-[22px] place-items-center text-g-faint">
                ⋮
              </span>
              <button
                type="button"
                onClick={() => setAll(true)}
                className="cursor-pointer rounded-g-xs text-g-body-sm text-g-muted underline decoration-g-line-strong underline-offset-3 outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus"
              >
                Show {hidden} finished steps
              </button>
            </li>
          ) : null
        ) : (
          row(s, i === steps.length - 1)
        ),
      )}
    </ol>
  );
}
export interface MobileAgentTimelineProps extends Omit<AgentTimelineProps, 'density'> {
  /** What the run is about. */ title: string;
}
/** For phones: the running step and a bar of all steps. The list opens on a tap. */
export function MobileAgentTimeline({ steps, title, ...rest }: MobileAgentTimelineProps) {
  const at = steps.findIndex((s) => STATUS[s.status].live || s.status === 'waiting' || s.status === 'error'),
    i = at < 0 ? steps.length - 1 : at,
    cur = steps[i],
    done = steps.filter((s) => settled(s.status)).length;
  if (!cur) return null;
  return (
    <Collapsible
      className="rounded-g-lg border border-g-line bg-g-surface p-3"
      summary={
        <span className="flex min-w-0 items-center gap-3">
          <StatusGlyph status={cur.status} size="lg" label={STATUS[cur.status].label} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-g-caption text-g-muted">
              {title}, {done} of {steps.length} done
            </span>
            <span className="block truncate text-g-label text-g-ink">{cur.title}</span>
            <span aria-hidden className="mt-1.5 flex gap-0.5">
              {steps.map((s) => (
                <span
                  key={s.id}
                  className={cn(
                    'h-1 min-w-0.5 flex-1 rounded-g-full',
                    s.status === 'idle' ? 'bg-g-line' : TONE[STATUS[s.status].tone].solid,
                    STATUS[s.status].live && 'animate-g-pulse',
                  )}
                />
              ))}
            </span>
          </span>
        </span>
      }
    >
      <div className="pt-4">
        <AgentTimeline steps={steps} {...rest} />
      </div>
    </Collapsible>
  );
}
export interface Run {
  id: string;
  title: string;
  status: AgentStatus;
  at: string | number;
  duration?: number;
  steps?: readonly Step[];
  /** For example the cost. */ meta?: string;
}
export interface AgentExecutionHistoryProps {
  runs: readonly Run[];
  onOpen?: (run: Run) => void;
  timeZone?: string;
  empty?: ReactNode;
  className?: string;
}
/** Earlier runs, newest first. Each one opens to its steps. */
export function AgentExecutionHistory({
  runs,
  onOpen,
  timeZone,
  empty = 'No runs yet',
  className,
}: AgentExecutionHistoryProps) {
  if (!runs.length) return <p className="py-6 text-center text-g-body-sm text-g-muted">{empty}</p>;
  const line = (r: Run) => (
    <span className="flex min-w-0 items-center gap-3">
      <StatusGlyph status={r.status} label={STATUS[r.status].label} />
      <span className="min-w-0 flex-1">
        <span className="block text-g-label break-words text-g-ink">{r.title}</span>
        <span className="block text-g-caption text-g-muted tabular-nums">
          {[formatTime(r.at, timeZone), r.duration !== undefined && formatDuration(r.duration), r.meta]
            .filter(Boolean)
            .join(', ')}
        </span>
      </span>
    </span>
  );
  return (
    <ul aria-label="Earlier runs" className={cn('divide-y divide-g-line', className)}>
      {runs.map((r) => (
        <li key={r.id} className="py-2.5">
          {r.steps?.length ? (
            <Collapsible summary={line(r)}>
              <div className="py-3 pl-[34px]">
                <AgentTimeline steps={r.steps} density="compact" label={`Steps of ${r.title}`} />
              </div>
            </Collapsible>
          ) : onOpen ? (
            <button
              type="button"
              onClick={() => onOpen(r)}
              className="block w-full cursor-pointer rounded-g-sm text-left outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-g-focus"
            >
              {line(r)}
            </button>
          ) : (
            line(r)
          )}
        </li>
      ))}
    </ul>
  );
}
