'use client';
import type { ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { AgentModelIndicator, AgentStatus } from '@/components/gr8r/agent-status';
import { Avatar } from '@/components/gr8r/avatar';
import { Badge } from '@/components/gr8r/badge';
import { Icon } from '@/components/gr8r/icon';
import type { Agent, AgentStatus as Status } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface AgentIdentityCardProps {
  agent: Agent;
  /** Makes the card a choice in a list. */ selected?: boolean;
  onSelect?: () => void;
  /** Right side, for example a menu. */ actions?: ReactNode;
  className?: string;
}
/** Who an agent is, on one or two lines. */
export function AgentIdentityCard({ agent, selected, onSelect, actions, className }: AgentIdentityCardProps) {
  const body = (
    <>
      <AgentAvatar agent={agent} status={agent.status} size={40} decorative />
      <span className="min-w-0 flex-1">
        <span className="block text-g-h6 break-words text-g-ink">{agent.name}</span>
        {agent.role && <span className="block text-g-body-sm break-words text-g-muted">{agent.role}</span>}
      </span>
    </>
  );
  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-2 rounded-g-lg border bg-g-surface p-3',
        selected ? 'border-g-accent' : 'border-g-line',
        className,
      )}
    >
      {onSelect ? (
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-g-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-offset-4 focus-visible:ring-offset-g-surface"
        >
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}
      {actions}
    </div>
  );
}
export interface AgentProfileProps {
  agent: Agent;
  /** Numbers that describe its work. */ stats?: readonly { label: string; value: ReactNode }[];
  actions?: ReactNode;
  className?: string;
}
/** Everything about one agent: what it is for, what it may use, how it does. */
export function AgentProfile({ agent, stats, actions, className }: AgentProfileProps) {
  return (
    <article
      aria-label={agent.name}
      className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-5', className)}
    >
      <div className="flex flex-col gap-4 @md:flex-row @md:items-start">
        <AgentAvatar agent={agent} status={agent.status} size={56} decorative />
        <div className="min-w-0 flex-1">
          <h3 className="text-g-h4 break-words text-g-ink">{agent.name}</h3>
          {agent.role && <p className="text-g-body-sm text-g-muted">{agent.role}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {agent.status && <AgentStatus status={agent.status} size="sm" />}
            {agent.model && <AgentModelIndicator model={agent.model} />}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {agent.description && <p className="mt-4 max-w-[64ch] text-g-body text-g-ink">{agent.description}</p>}
      {!!agent.tools?.length && (
        <div className="mt-4">
          <p className="text-g-caption text-g-muted">Can use</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {agent.tools.map((t) => (
              <li key={t} className="max-w-full">
                <Badge variant="outline" icon="wrench">
                  {t}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!stats?.length && (
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-g-line pt-4 @md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0">
              <dt className="text-g-caption text-g-muted">{s.label}</dt>
              <dd className="text-g-h5 break-words text-g-ink tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
export interface AgentAssignmentProps {
  task: string;
  agent: Agent;
  /** Person who gave the task. */ by?: string;
  due?: string;
  status?: Status;
  className?: string;
}
/** Who works on what, and who asked for it. */
export function AgentAssignment({ task, agent, by, due, status = agent.status, className }: AgentAssignmentProps) {
  return (
    <div className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <p className="text-g-h6 break-words text-g-ink">{task}</p>
      <div className="mt-3 flex flex-col gap-2.5 @sm:flex-row @sm:items-center @sm:gap-3">
        {by && (
          <>
            <span className="flex min-w-0 items-center gap-2 text-g-body-sm">
              <Avatar name={by} size={24} />
              <span className="truncate">{by}</span>
            </span>
            <Icon name="arrow-right" size={14} label="gave it to" className="hidden text-g-faint @sm:block" />
          </>
        )}
        <span className="flex min-w-0 items-center gap-2 text-g-body-sm">
          <AgentAvatar agent={agent} size={24} decorative />
          <span className="truncate font-medium">{agent.name}</span>
        </span>
        <span className="flex flex-wrap items-center gap-3 @sm:ml-auto">
          {due && <span className="text-g-caption text-g-muted">Due {due}</span>}
          {status && <AgentStatus status={status} size="sm" />}
        </span>
      </div>
    </div>
  );
}
