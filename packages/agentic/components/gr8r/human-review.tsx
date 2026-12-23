import type { ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Avatar } from '@/components/gr8r/avatar';
import { Badge } from '@/components/gr8r/badge';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { TONE, type Agent, type Tone } from '@/lib/gr8r/types';
import { cn, formatTime } from '@/lib/gr8r/utils';

export interface AgentDecisionProps {
  agent: Agent;
  /** What the agent decided. */ choice: string;
  reason?: ReactNode;
  /** 0 to 1, only when your system really measures it. */ confidence?: number;
  /** What it did not choose, and why not. */ alternatives?: readonly { label: string; reason?: string }[];
  className?: string;
}
/** A decision that can be checked: the choice, the reason, and what was turned down. */
export function AgentDecision({ agent, choice, reason, confidence, alternatives, className }: AgentDecisionProps) {
  return (
    <article className={cn('min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        <AgentAvatar agent={agent} size={32} decorative />
        <div className="min-w-0 flex-1">
          <p className="text-g-caption text-g-muted">{agent.name} chose</p>
          <h3 className="text-g-h6 break-words text-g-ink">{choice}</h3>
          {reason && <div className="mt-1 text-g-body-sm break-words text-g-muted">{reason}</div>}
        </div>
        {confidence !== undefined && <Badge>{Math.round(confidence * 100)}% sure</Badge>}
      </div>
      {!!alternatives?.length && (
        <div className="mt-3 border-t border-g-line pt-3">
          <p className="text-g-caption text-g-muted">Not chosen</p>
          <ul className="mt-1.5 grid gap-1.5">
            {alternatives.map((a) => (
              <li key={a.label} className="text-g-body-sm break-words text-g-ink">
                {a.label}
                {a.reason && <span className="text-g-muted">. {a.reason}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
export interface ReviewEvent {
  id: string;
  /** A person's name, or an agent. */ who: string | Agent;
  kind: 'asked' | 'approved' | 'rejected' | 'changed' | 'comment';
  text?: string;
  at: string | number;
}
const KIND: Record<ReviewEvent['kind'], { icon: IconName; label: string; tone: Tone }> = {
  asked: { icon: 'hand', label: 'asked for approval', tone: 'waiting' },
  approved: { icon: 'check', label: 'approved', tone: 'success' },
  rejected: { icon: 'close', label: 'rejected', tone: 'error' },
  changed: { icon: 'edit', label: 'made changes', tone: 'running' },
  comment: { icon: 'message', label: 'commented', tone: 'idle' },
};
export interface HumanReviewTimelineProps {
  events: readonly ReviewEvent[];
  timeZone?: string;
  className?: string;
}
/** Who asked, who answered, and when. People are round, agents are square. */
export function HumanReviewTimeline({ events, timeZone, className }: HumanReviewTimelineProps) {
  return (
    <ol aria-label="Review history" className={cn('min-w-0', className)}>
      {events.map((e, i) => {
        const k = KIND[e.kind],
          name = typeof e.who === 'string' ? e.who : e.who.name;
        return (
          <li key={e.id} className="relative flex min-w-0 gap-3 pb-5 last:pb-0">
            {i < events.length - 1 && (
              <span aria-hidden className="absolute top-8 bottom-0.5 left-[13px] w-0.5 rounded-g-full bg-g-line" />
            )}
            <span className="relative size-7 shrink-0">
              {typeof e.who === 'string' ? (
                <Avatar name={e.who} size={28} />
              ) : (
                <AgentAvatar agent={e.who} size={28} decorative />
              )}
              <span
                aria-hidden
                className={cn(
                  'absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-g-full ring-2 ring-g-surface',
                  TONE[k.tone].soft,
                  TONE[k.tone].text,
                )}
              >
                <Icon name={k.icon} size={10} strokeWidth={2.6} />
              </span>
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="flex flex-wrap items-baseline gap-x-1.5 text-g-body-sm">
                <span className="font-medium break-words text-g-ink">{name}</span>
                <span className={TONE[k.tone].text}>{k.label}</span>
                <time
                  dateTime={new Date(e.at).toISOString()}
                  className="ml-auto font-g-mono text-g-data text-g-faint tabular-nums"
                >
                  {formatTime(e.at, timeZone).slice(0, 5)}
                </time>
              </p>
              {e.text && <p className="mt-0.5 text-g-body-sm break-words text-g-muted">{e.text}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
