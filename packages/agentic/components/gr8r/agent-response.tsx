'use client';
import type { ReactNode } from 'react';
import { AgentMessage } from '@/components/gr8r/chat';
import { CitationCard, type Citation } from '@/components/gr8r/citation-card';
import { MessageActions, type MessageActionsProps } from '@/components/gr8r/message-actions';
import { ReasoningSummary } from '@/components/gr8r/thinking-indicator';
import type { Agent, AgentStatus } from '@/lib/gr8r/types';

export interface AgentResponseProps extends Omit<MessageActionsProps, 'text' | 'children'> {
  agent: Agent;
  text: string;
  status?: AgentStatus;
  reasoning?: ReactNode;
  reasoningTime?: number;
  /** Tool calls and other work before the answer. */ work?: ReactNode;
  sources?: readonly Citation[];
  error?: string;
  onRetry?: () => void;
}
/** A complete answer: reasoning, work, text, sources and actions, in that order. */
export function AgentResponse({
  agent,
  text,
  status = 'success',
  reasoning,
  reasoningTime,
  work,
  sources,
  error,
  onRetry,
  className,
  ...act
}: AgentResponseProps) {
  return (
    <AgentMessage
      agent={agent}
      status={status === 'thinking' && reasoning ? 'running' : status}
      error={error}
      onRetry={onRetry}
      className={className}
      before={
        <>
          {reasoning && (
            <ReasoningSummary thinking={status === 'thinking'} duration={reasoningTime}>
              {reasoning}
            </ReasoningSummary>
          )}
          {work}
        </>
      }
      after={
        status === 'success' && (
          <>
            {!!sources?.length && (
              <div>
                <p className="mb-2 text-g-caption text-g-muted">
                  {sources.length} {sources.length === 1 ? 'source' : 'sources'}
                </p>
                <ul className="grid gap-2 @xl:grid-cols-2">
                  {sources.map((s, i) => (
                    <li key={s.id} className="min-w-0">
                      <CitationCard source={s} index={i + 1} className="h-full" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <MessageActions text={text} {...act} />
          </>
        )
      }
    >
      {text}
    </AgentMessage>
  );
}
