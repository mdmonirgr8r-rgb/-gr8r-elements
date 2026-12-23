'use client';
import { IconButton } from '@/components/gr8r/button';
import { StatusGlyph } from '@/components/gr8r/agent-status';
import { useCopy, useStickToEnd } from '@/lib/gr8r/hooks';
import { STATUS, type AgentStatus } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface TerminalLine {
  kind?: 'command' | 'output' | 'error';
  text: string;
}
export interface TerminalProps {
  lines: readonly TerminalLine[];
  title?: string;
  status?: AgentStatus;
  exitCode?: number;
  height?: number;
  onStop?: () => void;
  className?: string;
}
/* Color codes of command line programs are taken out: they would show up as noise. */
const plain = (s: string) => s.replace(/\u001b\[[0-9;?]*[A-Za-z]/g, '');
/** Commands and what they printed. It shows text only and never runs anything. */
export function Terminal({
  lines,
  title = 'Terminal',
  status,
  exitCode,
  height = 280,
  onStop,
  className,
}: TerminalProps) {
  const { copy, copied } = useCopy(),
    { ref, onScroll } = useStickToEnd<HTMLDivElement>(lines.length + (lines[lines.length - 1]?.text.length ?? 0));
  return (
    <section
      aria-label={title}
      className={cn('min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex min-h-10 items-center gap-2 border-b border-g-line bg-g-raised pr-1.5 pl-4">
        {status && <StatusGlyph status={status} size="sm" label={STATUS[status].label} />}
        <span className="min-w-0 flex-1 truncate text-g-label text-g-ink">{title}</span>
        {exitCode !== undefined && (
          <span className={cn('font-g-mono text-g-data', exitCode ? 'text-g-error' : 'text-g-muted')}>
            exit {exitCode}
          </span>
        )}
        {onStop && status && STATUS[status].live && <IconButton size="sm" icon="stop" label="Stop" onClick={onStop} />}
        <IconButton
          size="sm"
          icon={copied ? 'check' : 'copy'}
          label={copied ? 'Copied' : 'Copy output'}
          onClick={() => copy(lines.map((l) => (l.kind === 'command' ? `$ ${l.text}` : plain(l.text))).join('\n'))}
        />
      </header>
      <div
        ref={ref}
        onScroll={onScroll}
        tabIndex={0}
        role="log"
        aria-label={`${title}, output`}
        style={{ maxHeight: height }}
        className="overflow-auto px-4 py-3 font-g-mono text-g-code outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
      >
        {lines.map((l, i) => (
          <div
            key={i}
            className={cn(
              'break-words whitespace-pre-wrap',
              l.kind === 'command'
                ? 'mt-2 font-medium text-g-ink first:mt-0'
                : l.kind === 'error'
                  ? 'text-g-error'
                  : 'text-g-muted',
            )}
          >
            {l.kind === 'command' && (
              <span aria-hidden className="mr-2 text-g-accent select-none">
                $
              </span>
            )}
            {plain(l.text) || ' '}
          </div>
        ))}
        {status && STATUS[status].live && (
          <span aria-hidden className="inline-block h-[1.1em] w-[7px] animate-g-caret bg-g-muted align-text-bottom" />
        )}
      </div>
    </section>
  );
}
