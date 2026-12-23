'use client';
import { AgentAvatar, AgentGroup } from '@/components/gr8r/agent-avatar';
import { AgentStatus, StatusGlyph } from '@/components/gr8r/agent-status';
import { Icon } from '@/components/gr8r/icon';
import { STATUS, type Agent, type AgentStatus as Status } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface AgentRoutingProps {
  request: string;
  /** Who could take it. `score` 0 to 1 comes from your router. */ candidates: readonly {
    agent: Agent;
    score?: number;
    reason?: string;
  }[];
  chosen?: string;
  className?: string;
}
/** Which agent gets a request, and why. */
export function AgentRouting({ request, candidates, chosen, className }: AgentRoutingProps) {
  return (
    <section
      aria-label="Routing"
      className={cn('min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}
    >
      <p className="text-g-caption text-g-muted">Request</p>
      <p className="mt-0.5 text-g-body break-words text-g-ink">{request}</p>
      <ul aria-label="Agents" className="mt-3.5 grid gap-1">
        {candidates.map((c) => {
          const on = c.agent.id === chosen;
          return (
            <li
              key={c.agent.id}
              className={cn(
                'flex min-w-0 items-center gap-3 rounded-g-md border p-2.5',
                on ? 'border-g-success' : 'border-transparent',
              )}
            >
              <AgentAvatar agent={c.agent} size={30} decorative className={!on && chosen ? 'opacity-60' : undefined} />
              <span className="min-w-0 flex-1">
                <span className="block text-g-label break-words text-g-ink">{c.agent.name}</span>
                {c.reason && <span className="block text-g-body-sm break-words text-g-muted">{c.reason}</span>}
              </span>
              {c.score !== undefined && (
                <span className="shrink-0 text-g-body-sm text-g-muted tabular-nums">{Math.round(c.score * 100)}%</span>
              )}
              {on && <Icon name="circle-check" size={17} label="Chosen" className="text-g-success" />}
            </li>
          );
        })}
      </ul>
      {!chosen && (
        <p role="status" className="mt-2 px-2.5 text-g-body-sm text-g-muted">
          Choosing an agent
        </p>
      )}
    </section>
  );
}
export interface Dependency {
  id: string;
  title: string;
  status: Status;
  /** Ids of what has to be done first. */ needs?: readonly string[];
}
export interface AgentDependenciesProps {
  items: readonly Dependency[];
  label?: string;
  className?: string;
}
/** What waits for what. Something that cannot start says which part holds it back. */
export function AgentDependencies({ items, label = 'Dependencies', className }: AgentDependenciesProps) {
  const by = new Map(items.map((i) => [i.id, i]));
  return (
    <ul
      aria-label={label}
      className={cn('min-w-0 divide-y divide-g-line rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      {items.map((i) => {
        const open = (i.needs ?? []).filter((n) => by.get(n)?.status !== 'success'),
          blocked = i.status === 'idle' && open.length > 0,
          dead = open.some((n) => ['error', 'cancelled'].includes(by.get(n)?.status ?? ''));
        return (
          <li key={i.id} className="flex min-w-0 items-start gap-3 px-4 py-3">
            <StatusGlyph status={i.status} label={STATUS[i.status].label} />
            <div className="min-w-0 flex-1">
              <p className="text-g-label break-words text-g-ink">{i.title}</p>
              {i.needs?.length ? (
                <p className={cn('text-g-body-sm break-words', dead && blocked ? 'text-g-error' : 'text-g-muted')}>
                  {blocked
                    ? `${dead ? 'Blocked by' : 'Waits for'} ${open.map((n) => by.get(n)?.title ?? `${n} (not in this list)`).join(', ')}`
                    : `${i.status === 'idle' ? 'Ready. Needed' : 'Needed'} ${i.needs.map((n) => by.get(n)?.title ?? n).join(', ')}`}
                </p>
              ) : (
                <p className="text-g-body-sm text-g-muted">Needs nothing first</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
export interface AgentCollaborationProps {
  goal: string;
  members: readonly { agent: Agent; part: string; status?: Status }[];
  /** Results that all of them can read. */ shared?: readonly string[];
  className?: string;
}
/** One goal, several agents, and what each one does. */
export function AgentCollaboration({ goal, members, shared, className }: AgentCollaborationProps) {
  return (
    <section
      aria-label={goal}
      className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="min-w-0 flex-1 basis-48 text-g-h6 break-words text-g-ink">{goal}</h3>
        <AgentGroup agents={members.map((m) => m.agent)} size={28} />
      </div>
      <ul className="mt-4 grid gap-4 @lg:grid-cols-2">
        {members.map((m) => (
          <li key={m.agent.id} className="flex min-w-0 gap-3">
            <AgentAvatar agent={m.agent} size={32} decorative />
            <div className="min-w-0">
              <p className="text-g-label break-words text-g-ink">{m.agent.name}</p>
              <p className="text-g-body-sm break-words text-g-muted">{m.part}</p>
              {(m.status ?? m.agent.status) && (
                <AgentStatus status={(m.status ?? m.agent.status)!} size="sm" className="mt-1" />
              )}
            </div>
          </li>
        ))}
      </ul>
      {!!shared?.length && (
        <div className="mt-4 border-t border-g-line pt-3">
          <p className="text-g-caption text-g-muted">Everyone can read</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {shared.map((s) => (
              <li key={s} className="flex min-w-0 items-center gap-1.5 text-g-body-sm text-g-ink">
                <Icon name="file-text" size={14} className="text-g-faint" />
                <span className="min-w-0 break-words">{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
