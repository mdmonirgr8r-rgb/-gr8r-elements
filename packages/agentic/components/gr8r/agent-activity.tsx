'use client';
import { useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Button } from '@/components/gr8r/button';
import type { Agent } from '@/lib/gr8r/types';
import { cn, formatTime } from '@/lib/gr8r/utils';

export interface ActivityEvent {
  id: string;
  agent: Agent;
  /** For example "opened a pull request". */ action: string;
  /** What it was done to. */ target?: string;
  at: string | number;
}
export interface AgentActivityProps {
  events: readonly ActivityEvent[];
  /** Shown before "Show more". */ limit?: number;
  timeZone?: string;
  className?: string;
}
/** Who did what, newest first. */
export function AgentActivity({ events, limit = 6, timeZone, className }: AgentActivityProps) {
  const [n, setN] = useState(limit);
  if (!events.length) return <p className="py-6 text-center text-g-body-sm text-g-muted">No activity yet</p>;
  return (
    <div className={className}>
      <ul aria-label="Activity" className="grid gap-3.5">
        {events.slice(0, n).map((e) => (
          <li key={e.id} className="flex min-w-0 items-start gap-3">
            <AgentAvatar agent={e.agent} size={26} decorative />
            <p className="min-w-0 flex-1 pt-0.5 text-g-body-sm break-words text-g-muted">
              <span className="font-medium text-g-ink">{e.agent.name}</span> {e.action}
              {e.target && (
                <>
                  {' '}
                  <span className="text-g-ink">{e.target}</span>
                </>
              )}
            </p>
            <time
              dateTime={new Date(e.at).toISOString()}
              className={cn('shrink-0 pt-1 font-g-mono text-g-data text-g-faint tabular-nums')}
            >
              {formatTime(e.at, timeZone).slice(0, 5)}
            </time>
          </li>
        ))}
      </ul>
      {events.length > n && (
        <Button size="sm" variant="ghost" className="mt-3" onClick={() => setN(n + limit)}>
          Show {Math.min(limit, events.length - n)} more
        </Button>
      )}
    </div>
  );
}
