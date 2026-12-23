'use client';
import { Badge } from '@/components/gr8r/badge';
import { CodeBlock } from '@/components/gr8r/code-block';
import { Collapsible } from '@/components/gr8r/collapsible';
import { JsonViewer } from '@/components/gr8r/json-viewer';
import { ToolOutput } from '@/components/gr8r/tool-call';
import type { Tone } from '@/lib/gr8r/types';
import { cn, formatDuration, stringify } from '@/lib/gr8r/utils';

const SECRET = /authorization|cookie|token|secret|api[-_]?key|password/i;
/** Values of secret headers are never shown, also not in the copied command. */
export const redactHeaders = (h: Record<string, string>) =>
  Object.fromEntries(Object.entries(h).map(([k, v]) => [k, SECRET.test(k) ? 'hidden' : v]));
function Headers({ value }: { value: Record<string, string> }) {
  const l = Object.entries(redactHeaders(value));
  return (
    <Collapsible
      summary={
        <span className="text-g-body-sm text-g-muted">
          {l.length} {l.length === 1 ? 'header' : 'headers'}
        </span>
      }
    >
      <dl className="mt-2 grid gap-1 font-g-mono text-g-data">
        {l.map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-wrap gap-x-2">
            <dt className="text-g-running">{k}</dt>
            <dd className={cn('min-w-0 break-all', v === 'hidden' ? 'text-g-faint italic' : 'text-g-ink')}>{v}</dd>
          </div>
        ))}
      </dl>
    </Collapsible>
  );
}
export interface ApiRequestViewerProps {
  method?: string;
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
  /** Also shows it as a curl command. */ curl?: boolean;
  className?: string;
}
const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
export function ApiRequestViewer({
  method = 'GET',
  url,
  headers,
  body,
  curl = true,
  className,
}: ApiRequestViewerProps) {
  const cmd = [
    `curl -X ${method} ${quote(url)}`,
    ...Object.entries(headers ? redactHeaders(headers) : {}).map(
      ([k, v]) => `-H ${quote(`${k}: ${v === 'hidden' ? 'YOUR_VALUE' : v}`)}`,
    ),
    ...(body !== undefined ? [`-d ${quote(stringify(body, 0))}`] : []),
  ].join(' \\\n  ');
  return (
    <section
      aria-label={`Request ${method} ${url}`}
      className={cn('grid min-w-0 gap-3 rounded-g-lg border border-g-line bg-g-surface p-4', className)}
    >
      <p className="flex min-w-0 items-start gap-2.5">
        <Badge tone="running">{method}</Badge>
        <span className="min-w-0 font-g-mono text-g-code break-all text-g-ink">{url}</span>
      </p>
      {headers && <Headers value={headers} />}
      {body !== undefined && <JsonViewer title="Body" value={body} maxHeight={260} />}
      {curl && (
        <Collapsible summary={<span className="text-g-body-sm text-g-muted">As a curl command</span>}>
          <CodeBlock className="mt-2" title="curl" lang="bash" code={cmd} />
        </Collapsible>
      )}
    </section>
  );
}
export interface ApiResponseViewerProps {
  status: number;
  statusText?: string;
  duration?: number;
  headers?: Record<string, string>;
  body?: unknown;
  className?: string;
}
export function ApiResponseViewer({ status, statusText, duration, headers, body, className }: ApiResponseViewerProps) {
  const tone: Tone = status >= 400 ? 'error' : status >= 300 ? 'waiting' : 'success';
  return (
    <section
      aria-label={`Response ${status}`}
      className={cn('grid min-w-0 gap-3 rounded-g-lg border border-g-line bg-g-surface p-4', className)}
    >
      <p className="flex flex-wrap items-center gap-2.5">
        <Badge
          tone={tone}
          icon={status >= 400 ? 'close' : 'check'}
        >{`${status}${statusText ? ` ${statusText}` : ''}`}</Badge>
        {duration !== undefined && (
          <span className="font-g-mono text-g-data text-g-muted tabular-nums">{formatDuration(duration)}</span>
        )}
      </p>
      {headers && <Headers value={headers} />}
      {body !== undefined ? (
        <ToolOutput title="Body" value={body} />
      ) : (
        <p className="text-g-body-sm text-g-muted">The body is empty.</p>
      )}
    </section>
  );
}
