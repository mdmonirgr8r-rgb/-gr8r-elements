'use client';
import type { ReactNode } from 'react';
import { AgentTask } from '@/components/gr8r/agent-execution-card';
import { AgentBadge, StatusGlyph } from '@/components/gr8r/agent-status';
import { Icon } from '@/components/gr8r/icon';
import { STATUS, TONE, type Agent, type AgentStatus } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface FlowStep {
  id: string;
  title: string;
  status: AgentStatus;
  detail?: string;
  agent?: Agent;
  duration?: number;
}
const Task = ({ s }: { s: FlowStep }) => (
  <AgentTask title={s.title} status={s.status} detail={s.detail} agent={s.agent} duration={s.duration} />
);
export interface SequentialExecutionProps {
  steps: readonly FlowStep[];
  label?: string;
  className?: string;
}
/** One after the other. In a wide box the steps stand side by side. */
export function SequentialExecution({ steps, label = 'Steps in order', className }: SequentialExecutionProps) {
  return (
    <div className={cn('@container min-w-0', className)}>
      <ol aria-label={label} className="flex flex-col gap-2 @3xl:flex-row @3xl:items-stretch">
        {steps.map((s, i) => (
          <li key={s.id} className="flex min-w-0 flex-1 flex-col gap-2 @3xl:flex-row @3xl:items-center">
            <div
              className={cn(
                'h-full min-w-0 flex-1 rounded-g-lg border bg-g-surface p-3',
                STATUS[s.status].live ? TONE[STATUS[s.status].tone].border : 'border-g-line',
              )}
            >
              <Task s={s} />
            </div>
            {i < steps.length - 1 && (
              <Icon name="arrow-right" size={14} className="mx-auto rotate-90 text-g-faint @3xl:mx-0 @3xl:rotate-0" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
export interface ParallelExecutionProps {
  lanes: readonly FlowStep[];
  /** What comes before and after. */ start?: string;
  end?: string;
  /** `all` waits for every lane, `any` for the first. */ wait?: 'all' | 'any';
  label?: string;
  className?: string;
}
/** Several at the same time, joined at the end. */
export function ParallelExecution({
  lanes,
  start = 'Start',
  end = 'Join',
  wait = 'all',
  label = 'At the same time',
  className,
}: ParallelExecutionProps) {
  const ok = lanes.filter((l) => l.status === 'success').length,
    need = wait === 'all' ? lanes.length : 1,
    done = ok >= need,
    bad =
      !done &&
      lanes.every(
        (l) => !STATUS[l.status].live && l.status !== 'waiting' && l.status !== 'idle' && l.status !== 'paused',
      );
  return (
    <section aria-label={label} className={cn('@container min-w-0', className)}>
      <p className="flex items-center gap-2 text-g-label text-g-ink">
        <StatusGlyph status="success" size="sm" />
        {start}
      </p>
      <ul className="my-2 ml-[7px] grid gap-2 border-l-2 border-g-line py-1 pl-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
        {lanes.map((s) => (
          <li
            key={s.id}
            className={cn(
              'min-w-0 rounded-g-lg border bg-g-surface p-3',
              STATUS[s.status].live ? TONE[STATUS[s.status].tone].border : 'border-g-line',
            )}
          >
            <Task s={s} />
          </li>
        ))}
      </ul>
      <p role="status" className="flex flex-wrap items-center gap-x-2 text-g-label text-g-ink">
        <StatusGlyph status={done ? 'success' : bad ? 'error' : 'idle'} size="sm" />
        {end}
        <span className="font-normal text-g-muted">
          {done
            ? 'all needed parts are done'
            : bad
              ? 'not enough parts finished'
              : wait === 'all'
                ? `waits for ${lanes.length - ok} more`
                : 'waits for the first one'}
        </span>
      </p>
    </section>
  );
}
export interface Branch {
  id: string;
  /** When this way is taken. */ when: string;
  then: ReactNode;
  /** Taken, still open, or not taken. */ state: 'taken' | 'open' | 'skipped';
}
export interface WorkflowBranchProps {
  question: string;
  branches: readonly Branch[];
  className?: string;
}
/** One question, several ways. The ways that were not taken stay readable. */
export function WorkflowBranch({ question, branches, className }: WorkflowBranchProps) {
  return (
    <section aria-label={question} className={cn('@container min-w-0', className)}>
      <h3 className="flex items-start gap-2.5 text-g-h6 text-g-ink">
        <span className="grid size-6 shrink-0 place-items-center rounded-g-sm bg-g-sunken">
          <Icon name="git-branch" size={14} />
        </span>
        <span className="min-w-0 pt-0.5 break-words">{question}</span>
      </h3>
      <ul className="mt-3 ml-[11px] grid gap-3 border-l-2 border-g-line pl-5 @lg:ml-0 @lg:auto-cols-fr @lg:grid-flow-col @lg:border-0 @lg:pl-0">
        {branches.map((b) => (
          <li
            key={b.id}
            className={cn(
              'min-w-0 rounded-g-lg border p-3.5',
              b.state === 'taken' ? 'border-g-success bg-g-surface' : 'border-g-line bg-g-surface',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={cn(
                  'min-w-0 text-g-label break-words',
                  b.state === 'skipped' ? 'text-g-muted' : 'text-g-ink',
                )}
              >
                {b.when}
              </span>
              <AgentBadge status={b.state === 'taken' ? 'success' : b.state === 'open' ? 'idle' : 'cancelled'}>
                {{ taken: 'Taken', open: 'Open', skipped: 'Not taken' }[b.state]}
              </AgentBadge>
            </div>
            <div
              className={cn('mt-2 text-g-body-sm break-words', b.state === 'skipped' ? 'text-g-muted' : 'text-g-ink')}
            >
              {b.then}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
export interface Rule {
  id: string;
  /** For example "confidence". */ field: string;
  test: string;
  value: string;
  /** The value that was found. */ actual?: string;
  result?: boolean;
}
export interface ConditionalFlowProps {
  rules: readonly Rule[];
  match?: 'all' | 'any';
  then: string;
  otherwise: string;
  className?: string;
}
/** The rules behind a decision, each with what was found. */
export function ConditionalFlow({ rules, match = 'all', then, otherwise, className }: ConditionalFlowProps) {
  const known = rules.length > 0 && rules.every((r) => r.result !== undefined),
    yes = match === 'all' ? rules.every((r) => r.result) : rules.some((r) => r.result);
  return (
    <section aria-label="Rules" className={cn('min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <p className="text-g-body-sm text-g-muted">If {match === 'all' ? 'all of these are' : 'one of these is'} true</p>
      <ul className="mt-2 grid gap-1.5">
        {rules.map((r) => (
          <li
            key={r.id}
            className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 rounded-g-sm bg-g-sunken px-3 py-2 text-g-body-sm"
          >
            {r.result !== undefined && (
              <Icon
                name={r.result ? 'circle-check' : 'circle-x'}
                size={15}
                label={r.result ? 'True' : 'Not true'}
                className={r.result ? 'text-g-success' : 'text-g-error'}
              />
            )}
            <span className="font-g-mono text-g-code break-all text-g-ink">{r.field}</span>
            <span className="text-g-muted">{r.test}</span>
            <span className="font-g-mono text-g-code break-all text-g-ink">{r.value}</span>
            {r.actual !== undefined && (
              <span className="text-g-caption text-g-muted @md:ml-auto">found {r.actual}</span>
            )}
          </li>
        ))}
      </ul>
      <dl className="mt-3 grid gap-1.5 text-g-body-sm">
        {(
          [
            ['Then', then, true],
            ['Otherwise', otherwise, false],
          ] as const
        ).map(([k, v, side]) => (
          <div key={k} className={cn('flex min-w-0 gap-3', known && yes !== side ? 'text-g-muted' : 'text-g-ink')}>
            <dt className="w-20 shrink-0 text-g-muted">{k}</dt>
            <dd className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 break-words">
              {v}
              {known && yes === side && <AgentBadge status="success">Taken</AgentBadge>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
