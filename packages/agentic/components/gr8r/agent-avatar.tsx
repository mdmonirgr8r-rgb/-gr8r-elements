'use client';
import { useState } from 'react';
import { Aura } from '@/components/gr8r/aura';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { STATUS, TONE, type Agent, type AgentStatus } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

/** Written out in full so that Tailwind finds them. */
const COLOR = ['bg-g-data-1', 'bg-g-data-2', 'bg-g-data-3', 'bg-g-data-4', 'bg-g-data-5', 'bg-g-data-6'];
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.codePointAt(0)!) >>> 0, 7);
/** The same name always gets the same color. */
export const agentColor = (a: Pick<Agent, 'name' | 'color'>) =>
  (a.color ?? (hash(a.name) % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;

export interface AgentAvatarProps {
  agent: Pick<Agent, 'name' | 'icon' | 'image' | 'color'>;
  size?: number;
  /** Shows a mark at the corner. */ status?: AgentStatus;
  /** Set it when the name is written beside the picture, so it is not read twice. */ decorative?: boolean;
  className?: string;
}
/** A picture that failed before the page was ready sends no event, so it is also checked once when it appears. */
const failed = (e: HTMLImageElement | null) => !!e && e.complete && e.naturalWidth === 0 && e.currentSrc !== '';
/** A square with a notch where the state sits. Agents are square, people are round, so nobody mistakes one for the other. */
export function AgentAvatar({ agent, size = 36, status, decorative = false, className }: AgentAvatarProps) {
  const [bad, setBad] = useState(false),
    s = status && STATUS[status],
    dot = Math.max(9, Math.round(size * 0.3)),
    icon: IconName = agent.icon ?? 'ai-agent',
    cut = dot / 2 + 2.5;
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : s ? `${agent.name}, ${s.label}` : agent.name}
      className={cn('relative inline-block shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <span
        className={cn(
          'grid size-full place-items-center overflow-hidden text-white dark:text-black',
          agent.image && !bad ? 'bg-g-sunken' : COLOR[agentColor(agent) - 1],
        )}
        style={{
          borderRadius: size * 0.27,
          ...(s
            ? {
                maskImage: `radial-gradient(circle ${cut}px at calc(100% - ${dot / 2 - 2}px) calc(100% - ${dot / 2 - 2}px), transparent 97%, #000)`,
              }
            : {}),
        }}
      >
        {agent.image && !bad ? (
          <img ref={(e) => { if (failed(e)) setBad(true); }} src={agent.image} alt="" className="size-full object-cover" onError={() => setBad(true)} />
        ) : (
          <Icon name={icon} size={Math.round(size * 0.58)} strokeWidth={size < 32 ? 1.9 : 1.7} />
        )}
      </span>
      {status === 'running' && size >= 32 && (
        <span className="absolute -inset-[3px]" style={{ borderRadius: size * 0.27 + 3 }}>
          <Aura />
        </span>
      )}
      {s && (
        <span
          className={cn('absolute grid place-items-center rounded-g-full text-white dark:text-black', TONE[s.tone].solid, s.live && 'animate-g-pulse')}
          style={{ width: dot, height: dot, right: -2, bottom: -2 }}
        >
          {status === 'success' && dot >= 10 && <Icon name="check" size={dot - 3} strokeWidth={3} />}
        </span>
      )}
    </span>
  );
}
export interface AgentPresenceProps {
  status: AgentStatus;
  label?: string;
  className?: string;
}
/** Only the dot and a word: online, busy, away. */
export function AgentPresence({ status, label, className }: AgentPresenceProps) {
  const s = STATUS[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-g-caption text-g-muted', className)}>
      <span aria-hidden className={cn('size-2 rounded-g-full', TONE[s.tone].solid, s.live && 'animate-g-pulse')} />
      {label ?? s.label}
    </span>
  );
}
export interface AgentGroupProps {
  agents: readonly Agent[];
  /** More than this are counted. */ max?: number;
  size?: number;
  label?: string;
  className?: string;
}
export function AgentGroup({ agents, max = 4, size = 32, label, className }: AgentGroupProps) {
  const show = agents.slice(0, max),
    rest = agents.length - show.length;
  return (
    <ul aria-label={label ?? `${agents.length} agents`} className={cn('flex items-center', className)}>
      {show.map((a, i) => (
        <li
          key={a.id}
          title={a.name}
          className="rounded-[30%] ring-2 ring-g-surface"
          style={{ marginLeft: i ? -size * 0.22 : 0 }}
        >
          <AgentAvatar agent={a} size={size} />
        </li>
      ))}
      {rest > 0 && <li className="ml-1.5 text-g-caption text-g-muted tabular-nums">and {rest} more</li>}
    </ul>
  );
}
