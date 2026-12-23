'use client';
import { motion, useReducedMotion } from 'motion/react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Collapsible } from '@/components/gr8r/collapsible';
import { Icon } from '@/components/gr8r/icon';
import type { Agent } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface AgentHandoffProps {
  from: Agent;
  to: Agent;
  /** Why the work moves. */ reason?: string;
  /** What the next agent receives. */ context?: readonly string[];
  state?: 'pending' | 'moving' | 'done';
  className?: string;
}
/** Work passes from one agent to the next. The packet travels while it moves and rests on the side that holds the work. */
export function AgentHandoff({ from, to, reason, context, state = 'done', className }: AgentHandoffProps) {
  const still = useReducedMotion(),
    side = (a: Agent, holds: boolean) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <AgentAvatar
          agent={a}
          size={34}
          decorative
          className={cn('transition-opacity duration-(--g-duration-slow)', !holds && 'opacity-45')}
        />
        <span className="min-w-0">
          <span className="block text-g-label break-words text-g-ink">{a.name}</span>
          {a.role && <span className="block truncate text-g-caption text-g-muted">{a.role}</span>}
        </span>
      </span>
    );
  return (
    <div
      role="group"
      aria-label={`Handoff from ${from.name} to ${to.name}, ${{ pending: 'not started', moving: 'in progress', done: 'done' }[state]}`}
      className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface p-4', className)}
    >
      <div className="grid items-center gap-2 @sm:grid-cols-[minmax(0,auto)_minmax(40px,1fr)_minmax(0,auto)] @sm:gap-4">
        {side(from, state !== 'done')}
        <span aria-hidden className="relative mx-[16px] h-7 w-0.5 bg-g-line @sm:mx-0 @sm:h-0.5 @sm:w-full">
          <span
            className={cn(
              'absolute inset-0 origin-top bg-g-accent transition-transform duration-(--g-duration-slow) @sm:origin-left',
              state === 'pending' ? 'scale-0' : state === 'done' ? 'scale-100' : 'scale-50',
            )}
          />
          <motion.span
            className="absolute grid size-6 -translate-1/2 place-items-center rounded-g-md border border-g-line bg-g-surface text-g-accent shadow-g-1"
            initial={false}
            animate={
              state === 'moving' && !still
                ? { left: ['50%', '50%'], top: ['50%', '50%'], scale: [1, 1.12, 1] }
                : { left: '50%', top: '50%', scale: 1 }
            }
            transition={
              state === 'moving'
                ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                : { type: 'spring', bounce: 0, duration: 0.4 }
            }
          >
            <Icon name={state === 'done' ? 'check' : 'package'} size={14} />
          </motion.span>
        </span>
        {side(to, state === 'done')}
      </div>
      {reason && <p className="mt-3 text-g-body-sm break-words text-g-muted">{reason}</p>}
      {!!context?.length && (
        <Collapsible
          className="mt-2"
          summary={
            <span className="text-g-caption text-g-muted">
              Passes on {context.length} {context.length === 1 ? 'item' : 'items'}
            </span>
          }
        >
          <ul className="grid gap-1 pt-2">
            {context.map((c) => (
              <li key={c} className="flex gap-2 text-g-body-sm break-words text-g-ink">
                <Icon name="file-text" size={14} className="mt-0.5 text-g-faint" />
                {c}
              </li>
            ))}
          </ul>
        </Collapsible>
      )}
    </div>
  );
}
