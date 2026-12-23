'use client';
import type { ReactNode } from 'react';
import { AgentStatus, StatusGlyph } from '@/components/gr8r/agent-status';
import { AgentTimeline } from '@/components/gr8r/agent-timeline';
import { Badge } from '@/components/gr8r/badge';
import { Button } from '@/components/gr8r/button';
import { Collapsible } from '@/components/gr8r/collapsible';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { JsonViewer } from '@/components/gr8r/json-viewer';
import { STATUS, type ToolCall } from '@/lib/gr8r/types';
import { cn, formatDuration, stringify } from '@/lib/gr8r/utils';

const KIND: Record<NonNullable<ToolCall['kind']>, { icon: IconName; label: string }> = {
  function: { icon: 'braces', label: 'Function' },
  api: { icon: 'globe', label: 'API' },
  mcp: { icon: 'plug', label: 'MCP' },
};
/** A short form of the input for one line: name: value, name: value */
const brief = (v: unknown) =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? Object.entries(v)
        .map(([k, x]) => `${k}: ${stringify(x, 0)}`)
        .join(', ')
    : v === undefined
      ? ''
      : stringify(v, 0);

export interface ToolDataProps {
  value: unknown;
  title?: string;
  maxHeight?: number;
  className?: string;
}
/** What went into a tool. */
export function ToolInput({ value, title = 'Input', ...rest }: ToolDataProps) {
  return <JsonViewer title={title} value={value} {...rest} />;
}
/** What came back. Plain text stays plain text. */
export function ToolOutput({ value, title = 'Output', maxHeight = 320, className }: ToolDataProps) {
  if (typeof value !== 'string')
    return <JsonViewer title={title} value={value} maxHeight={maxHeight} className={className} />;
  return (
    <section
      aria-label={title}
      className={cn('min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <h4 className="border-b border-g-line bg-g-raised px-4 py-2 text-g-label text-g-ink">{title}</h4>
      <pre
        tabIndex={0}
        style={{ maxHeight }}
        className="overflow-auto px-4 py-3 font-g-mono text-g-code break-words whitespace-pre-wrap text-g-ink outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
      >
        {value || 'Empty'}
      </pre>
    </section>
  );
}
export { ToolInput as JsonInputViewer, ToolOutput as JsonOutputViewer };
export interface ToolErrorProps {
  message: string;
  code?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}
export function ToolError({ message, code, onRetry, retrying, className }: ToolErrorProps) {
  return (
    <div role="alert" className={cn('min-w-0 rounded-g-md bg-g-error-soft p-3', className)}>
      <div className="flex min-w-0 gap-2 text-g-error">
        <Icon name="alert-triangle" className="mt-0.5" />
        <p className="min-w-0 flex-1 text-g-body-sm break-words whitespace-pre-wrap">
          {message}
          {code && <span className="block font-g-mono text-g-data">{code}</span>}
        </p>
      </div>
      {onRetry && (
        <Button size="sm" icon="refresh" loading={retrying} onClick={onRetry} className="mt-2.5 ml-6">
          Run it again
        </Button>
      )}
    </div>
  );
}
export interface ToolResultProps {
  /** One sentence a person understands. */ summary: ReactNode;
  value?: unknown;
  status?: 'success' | 'warning';
  className?: string;
}
/** The meaning of a result first, the data on request. */
export function ToolResult({ summary, value, status = 'success', className }: ToolResultProps) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex min-w-0 gap-2.5">
        <StatusGlyph status={status} size="sm" label={STATUS[status].label} className="mt-0.5" />
        <div className="min-w-0 flex-1 text-g-body-sm break-words text-g-ink">{summary}</div>
      </div>
      {value !== undefined && (
        <Collapsible className="mt-1.5 ml-[26px]" summary={<span className="text-g-caption text-g-muted">Data</span>}>
          <ToolOutput value={value} className="mt-2" />
        </Collapsible>
      )}
    </div>
  );
}
export interface ToolCallCardProps {
  call: ToolCall;
  /** What it is for, in plain words. */ purpose?: string;
  defaultOpen?: boolean;
  onRetry?: () => void;
  /** For example Allow and Deny, while it waits. */ actions?: ReactNode;
  className?: string;
}
function ToolCard({
  call: c,
  purpose,
  defaultOpen,
  onRetry,
  actions,
  line,
  className,
}: ToolCallCardProps & { line?: ReactNode }) {
  const k = KIND[c.kind ?? 'function'],
    short = brief(c.input);
  return (
    <article
      aria-label={`${k.label} ${c.name}, ${STATUS[c.status].label}`}
      className={cn('@container min-w-0 rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <Collapsible
        defaultOpen={defaultOpen ?? c.status === 'error'}
        summaryClassName="px-3.5 py-2.5"
        summary={
          <span className="flex min-w-0 items-center gap-3">
            <StatusGlyph status={c.status} />
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                <span className="font-g-mono text-g-code font-medium break-all text-g-ink">{line ?? c.name}</span>
                {c.source && c.kind !== 'api' && <Badge icon={k.icon}>{c.source}</Badge>}
              </span>
              {(purpose || short) && (
                <span className={cn('block truncate text-g-caption text-g-muted', !purpose && 'font-g-mono')}>
                  {purpose ?? short}
                </span>
              )}
            </span>
            <span className="hidden shrink-0 font-g-mono text-g-data text-g-faint tabular-nums @xs:inline">
              {c.duration !== undefined && !STATUS[c.status].live ? formatDuration(c.duration) : ''}
            </span>
          </span>
        }
      >
        <div className="grid gap-2.5 border-t border-g-line p-3.5">
          {c.input !== undefined && <ToolInput value={c.input} />}
          {c.error ? (
            <ToolError {...c.error} onRetry={onRetry} />
          ) : c.output !== undefined ? (
            <ToolOutput value={c.output} />
          ) : (
            <AgentStatus status={c.status} size="sm" />
          )}
        </div>
      </Collapsible>
      {actions && <div className="flex flex-wrap gap-2 border-t border-g-line px-3.5 py-3">{actions}</div>}
    </article>
  );
}
/** Any tool call: name, state, what went in and what came out. */
export const ToolCallCard = (p: ToolCallCardProps) => <ToolCard {...p} />;
/** Written like code: name(arguments). */
export function FunctionCall({ call, ...p }: ToolCallCardProps) {
  const a = call.input && typeof call.input === 'object' ? Object.keys(call.input).join(', ') : '';
  return (
    <ToolCard
      {...p}
      call={{ ...call, kind: 'function' }}
      line={
        <>
          {call.name}
          <span className="text-g-muted">({a})</span>
        </>
      }
    />
  );
}
export function ApiCall({ call, ...p }: ToolCallCardProps) {
  return (
    <ToolCard
      {...p}
      call={{ ...call, kind: 'api' }}
      line={
        <>
          <span className="text-g-running">{call.method ?? 'GET'}</span> {call.url ?? call.name}
        </>
      }
    />
  );
}
export function McpToolCard({ call, ...p }: ToolCallCardProps) {
  return <ToolCard {...p} call={{ ...call, kind: 'mcp' }} />;
}
export interface ToolExecutionProps {
  call: ToolCall;
  onCancel?: () => void;
  className?: string;
}
/** A running call on one line, for chats and phone screens. */
export function ToolExecution({ call, onCancel, className }: ToolExecutionProps) {
  const live = !!STATUS[call.status].live;
  return (
    <div role="status" className={cn('flex min-h-9 min-w-0 items-center gap-2.5 text-g-body-sm', className)}>
      <StatusGlyph status={call.status} size="sm" label={STATUS[call.status].label} />
      <span className="min-w-0 truncate">
        <span className="font-g-mono text-g-code text-g-ink">{call.name}</span>{' '}
        <span className="text-g-muted">
          {live ? brief(call.input) : call.error ? call.error.message : STATUS[call.status].label.toLowerCase()}
        </span>
      </span>
      <span className="ml-auto shrink-0 font-g-mono text-g-data text-g-faint tabular-nums">
        {call.duration !== undefined && formatDuration(call.duration)}
      </span>
      {live && onCancel && (
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Stop
        </Button>
      )}
    </div>
  );
}
export interface ToolExecutionTimelineProps {
  calls: readonly ToolCall[];
  onRetry?: (call: ToolCall) => void;
  className?: string;
}
/** All calls of a run in order. Each one opens to its data. */
export function ToolExecutionTimeline({ calls, onRetry, className }: ToolExecutionTimelineProps) {
  const by = new Map(calls.map((c) => [c.id, c]));
  return (
    <AgentTimeline
      label="Tool calls"
      className={className}
      steps={calls.map((c) => ({
        id: c.id,
        title: c.name,
        status: c.status,
        duration: c.duration,
        at: c.at,
        detail: brief(c.input).slice(0, 160) || undefined,
      }))}
      renderDetail={(s) => {
        const c = by.get(s.id)!;
        return (
          <div className="grid gap-2.5">
            {c.input !== undefined && <ToolInput value={c.input} />}
            {c.error ? (
              <ToolError {...c.error} onRetry={onRetry && (() => onRetry(c))} />
            ) : (
              c.output !== undefined && <ToolOutput value={c.output} />
            )}
          </div>
        );
      }}
    />
  );
}
