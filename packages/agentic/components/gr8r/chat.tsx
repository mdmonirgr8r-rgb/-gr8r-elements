'use client';
import type { ReactNode } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Button } from '@/components/gr8r/button';
import { ErrorState } from '@/components/gr8r/empty-state';
import {
  AttachmentPreview,
  PromptInput,
  PromptSuggestions,
  type Attachment,
  type PromptInputProps,
  type PromptSuggestionsProps,
} from '@/components/gr8r/prompt-input';
import { StreamingText } from '@/components/gr8r/streaming-text';
import { ThinkingIndicator } from '@/components/gr8r/thinking-indicator';
import { useStickToEnd } from '@/lib/gr8r/hooks';
import type { Agent, AgentStatus, ChatMessage } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface UserMessageProps {
  children: ReactNode;
  attachments?: readonly Attachment[];
  /** For example an edit button. */ actions?: ReactNode;
  className?: string;
}
export function UserMessage({ children, attachments, actions, className }: UserMessageProps) {
  return (
    <article aria-label="You" className={cn('flex min-w-0 flex-col items-end gap-1.5', className)}>
      {!!attachments?.length && (
        <div className="flex max-w-[85%] flex-wrap justify-end gap-2">
          {attachments.map((a) => (
            <AttachmentPreview key={a.id} file={a} />
          ))}
        </div>
      )}
      <div className="max-w-[85%] rounded-g-xl rounded-br-g-xs bg-g-hover px-4 py-2.5 text-g-body break-words whitespace-pre-wrap text-g-ink">
        {children}
      </div>
      {actions}
    </article>
  );
}
export interface AgentMessageProps {
  agent: Agent;
  /** Text is drawn with StreamingText. Anything else is shown as it is. */ children?: ReactNode;
  status?: AgentStatus;
  /** Before the text: reasoning, tool calls. */ before?: ReactNode;
  /** After it: citations, actions. */ after?: ReactNode;
  error?: string;
  onRetry?: () => void;
  className?: string;
}
export function AgentMessage({
  agent,
  children,
  status = 'success',
  before,
  after,
  error,
  onRetry,
  className,
}: AgentMessageProps) {
  const live = status === 'streaming',
    empty = children === undefined || children === '';
  return (
    <article aria-label={agent.name} className={cn('@container min-w-0', className)}>
      <div className="flex min-w-0 flex-col gap-2 @md:flex-row @md:gap-3">
        <div className="flex items-center gap-2 @md:self-start @md:pt-0.5">
          <AgentAvatar agent={agent} size={26} decorative />
          <span className="text-g-label text-g-ink @md:sr-only">{agent.name}</span>
        </div>
        <div className="grid min-w-0 flex-1 gap-3">
          {before}
          {status === 'thinking' && empty && <ThinkingIndicator />}
          {!empty && (typeof children === 'string' ? <StreamingText text={children} streaming={live} /> : children)}
          {live && empty && <StreamingText text="" streaming />}
          {status === 'cancelled' && <p className="text-g-body-sm text-g-muted">You stopped this answer.</p>}
          {status === 'error' && (
            <ErrorState
              title="The answer stopped"
              message={error ?? 'The connection to the agent was lost.'}
              onRetry={onRetry}
            />
          )}
          {after}
        </div>
      </div>
    </article>
  );
}
export interface ChatInterfaceProps extends Omit<PromptInputProps, 'className' | 'label'> {
  agent: Agent;
  messages: readonly ChatMessage[];
  /** Draw a message yourself. Return nothing to keep the usual look. */
  renderMessage?: (m: ChatMessage) => ReactNode;
  /** Under each finished answer. */
  renderActions?: (m: ChatMessage) => ReactNode;
  suggestions?: PromptSuggestionsProps['items'];
  onRetry?: () => void;
  header?: ReactNode;
  /** Between the messages and the field, for example an approval. */ notice?: ReactNode;
  emptyTitle?: string;
  className?: string;
}
/** A whole conversation. It follows new text until you scroll up, and it knows nothing about who answers. */
export function ChatInterface({
  agent,
  messages,
  renderMessage,
  renderActions,
  suggestions,
  onRetry,
  header,
  notice,
  emptyTitle = `What should ${agent.name} do?`,
  className,
  ...input
}: ChatInterfaceProps) {
  const last = messages[messages.length - 1],
    { ref, onScroll, away, toEnd } = useStickToEnd<HTMLDivElement>(
      `${messages.length}${last?.content.length}${last?.status}`,
    );
  return (
    <section
      aria-label={`Chat with ${agent.name}`}
      className={cn('@container flex h-full min-h-0 min-w-0 flex-col bg-g-bg', className)}
    >
      {header && <header className="shrink-0 border-b border-g-line px-4 py-2.5">{header}</header>}
      <div className="relative min-h-0 flex-1">
        <div
          ref={ref}
          onScroll={onScroll}
          tabIndex={0}
          role="log"
          aria-label="Messages"
          aria-live="off"
          className="h-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
        >
          <div className="mx-auto flex min-h-full max-w-(--g-size-reading) flex-col gap-6 px-4 py-5 @2xl:px-6">
            {!messages.length && (
              <div className="my-auto grid justify-items-start gap-4">
                <AgentAvatar agent={agent} size={44} decorative />
                <h2 className="text-g-h3 text-g-ink">{emptyTitle}</h2>
                {suggestions && <PromptSuggestions items={suggestions} layout="stack" onPick={input.onSend} />}
              </div>
            )}
            {messages.map(
              (m) =>
                renderMessage?.(m) ??
                (m.role === 'user' ? (
                  <UserMessage key={m.id}>{m.content}</UserMessage>
                ) : (
                  <AgentMessage
                    key={m.id}
                    agent={agent}
                    status={m.status}
                    onRetry={onRetry}
                    after={(m.status ?? 'success') === 'success' ? renderActions?.(m) : undefined}
                  >
                    {m.content}
                  </AgentMessage>
                )),
            )}
          </div>
        </div>
        {away && (
          <Button
            size="sm"
            icon="arrow-down"
            onClick={toEnd}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 shadow-g-2"
          >
            Newest
          </Button>
        )}
      </div>
      <div className="mx-auto w-full max-w-(--g-size-reading) shrink-0 px-3 pb-[max(12px,env(safe-area-inset-bottom))] @2xl:px-6">
        {notice && <div className="pb-3">{notice}</div>}
        <PromptInput {...input} label={`Message to ${agent.name}`} />
      </div>
    </section>
  );
}
