'use client';
import { useState } from 'react';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { Button } from '@/components/gr8r/button';
import { JsonViewer } from '@/components/gr8r/json-viewer';
import type { AgentStatus } from '@/lib/gr8r/types';
import { cn, formatTime } from '@/lib/gr8r/utils';

export interface InspectorEvent {
  id: string;
  /** For example "tool.finished". */ type: string;
  at: string | number;
  status?: AgentStatus;
  summary?: string;
  payload?: unknown;
}
export interface EventInspectorProps {
  events: readonly InspectorEvent[];
  title?: string;
  timeZone?: string;
  height?: number;
  className?: string;
}
/** Events beside their content. In a narrow box the content replaces the list, with a way back. */
export function EventInspector({ events, title = 'Events', timeZone, height = 360, className }: EventInspectorProps) {
  const [id, setId] = useState<string | null>(null),
    [opened, setOpened] = useState(false),
    cur = events.find((e) => e.id === id) ?? events[0];
  if (!cur)
    return (
      <p className="rounded-g-lg border border-g-line py-8 text-center text-g-body-sm text-g-muted">No events yet</p>
    );
  return (
    <section
      aria-label={title}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <div className="@xl:grid @xl:grid-cols-[minmax(200px,2fr)_3fr]">
        <ul
          aria-label={title}
          style={{ maxHeight: height }}
          className={cn(
            'divide-y divide-g-line overflow-y-auto @xl:block @xl:border-r @xl:border-g-line',
            opened && 'hidden',
          )}
        >
          {events.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                aria-current={e.id === cur.id || undefined}
                onClick={() => {
                  setId(e.id);
                  setOpened(true);
                }}
                className={cn(
                  'flex w-full cursor-pointer items-start gap-2.5 px-3.5 py-2.5 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset',
                  e.id === cur.id && '@xl:bg-g-hover',
                )}
              >
                <StatusGlyph status={e.status ?? 'idle'} size="sm" className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className="block font-g-mono text-g-data font-medium break-all text-g-ink">{e.type}</span>
                  {e.summary && <span className="block truncate text-g-caption text-g-muted">{e.summary}</span>}
                </span>
                <time className="shrink-0 font-g-mono text-g-data text-g-muted tabular-nums">
                  {formatTime(e.at, timeZone)}
                </time>
              </button>
            </li>
          ))}
        </ul>
        <div className={cn('min-w-0 p-3.5 @xl:block', !opened && 'hidden')}>
          <Button
            size="sm"
            variant="ghost"
            icon="chevron-left"
            onClick={() => setOpened(false)}
            className="mb-2 -ml-2 @xl:hidden"
          >
            All events
          </Button>
          <h4 className="font-g-mono text-g-code font-medium break-all text-g-ink">{cur.type}</h4>
          {cur.summary && <p className="mt-1 mb-3 text-g-body-sm break-words text-g-muted">{cur.summary}</p>}
          {cur.payload !== undefined ? (
            <JsonViewer key={cur.id} title="Payload" value={cur.payload} maxHeight={height - 120} />
          ) : (
            <p className="text-g-body-sm text-g-muted">This event carries no data.</p>
          )}
        </div>
      </div>
    </section>
  );
}
