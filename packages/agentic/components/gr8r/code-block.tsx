'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { Button, IconButton } from '@/components/gr8r/button';
import { Segmented } from '@/components/gr8r/tabs';
import { lines, type Lang, type TokenKind } from '@/lib/gr8r/highlight';
import { useCopy } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

const KIND: Record<TokenKind, string> = {
  plain: '',
  comment: 'text-g-faint italic',
  string: 'text-g-success',
  number: 'text-g-waiting',
  keyword: 'text-g-thinking',
  name: 'text-g-running',
  mark: 'text-g-muted',
};
export interface SyntaxHighlightProps {
  code: string;
  lang?: Lang;
  /** Lines to mark, from 1. */ mark?: readonly number[];
  numbers?: boolean;
  wrap?: boolean;
  className?: string;
}
/** Colored code without a frame, for use inside other components. */
export function SyntaxHighlight({
  code,
  lang = 'ts',
  mark,
  numbers = false,
  wrap = false,
  className,
}: SyntaxHighlightProps) {
  const l = useMemo(() => lines(code, lang), [code, lang]);
  return (
    <code className={cn('block min-w-max font-g-mono text-g-code text-g-ink', wrap && 'min-w-0', className)}>
      {l.map((t, i) => (
        <span
          key={i}
          className={cn(
            'flex px-4',
            mark?.includes(i + 1) && 'bg-g-accent-soft shadow-[inset_2px_0_0_var(--g-accent)]',
          )}
        >
          {numbers && (
            <span aria-hidden className="mr-4 w-6 shrink-0 text-right text-g-faint select-none tabular-nums">
              {i + 1}
            </span>
          )}
          <span className={cn('min-w-0 flex-1', wrap ? 'break-words whitespace-pre-wrap' : 'whitespace-pre')}>
            {t.length
              ? t.map((x, k) =>
                  KIND[x.kind] ? (
                    <span key={k} className={KIND[x.kind]}>
                      {x.text}
                    </span>
                  ) : (
                    x.text
                  ),
                )
              : '\n'}
          </span>
        </span>
      ))}
    </code>
  );
}
export interface CodeBlockProps extends Omit<SyntaxHighlightProps, 'className'> {
  /** File name or what it is. */ title?: string;
  /** Pixels before it scrolls. */ maxHeight?: number;
  /** Right of the title. */ actions?: ReactNode;
  className?: string;
}
export function CodeBlock({
  code,
  title,
  maxHeight = 420,
  actions,
  wrap: startWrap = false,
  lang = 'ts',
  className,
  ...rest
}: CodeBlockProps) {
  const { copy, copied, failed } = useCopy(),
    [wrap, setWrap] = useState(startWrap);
  return (
    <figure className={cn('min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}>
      <figcaption className="flex min-h-10 items-center gap-1 border-b border-g-line bg-g-raised pr-1.5 pl-4">
        <span className="min-w-0 flex-1 truncate font-g-mono text-g-data text-g-muted">{title ?? lang}</span>
        {actions}
        <IconButton
          size="sm"
          icon="swap"
          label={wrap ? 'Do not wrap lines' : 'Wrap lines'}
          aria-pressed={wrap}
          onClick={() => setWrap(!wrap)}
        />
        <IconButton
          size="sm"
          icon={copied ? 'check' : 'copy'}
          label={copied ? 'Copied' : failed ? 'The browser did not allow it' : 'Copy code'}
          onClick={() => copy(code)}
        />
      </figcaption>
      <pre
        tabIndex={0}
        aria-label={title ?? 'Code'}
        style={{ maxHeight }}
        className="overflow-auto overscroll-x-contain py-3 outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
      >
        <SyntaxHighlight code={code} lang={lang} wrap={wrap} {...rest} />
      </pre>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </figure>
  );
}
export interface CodeTabsProps {
  tabs: readonly { label: string; code: string; lang?: Lang }[];
  /** Name of the choice, for screen readers. */ label?: string;
  maxHeight?: number;
  className?: string;
}
/** The same thing in several files or languages. */
export function CodeTabs({ tabs, label = 'File', maxHeight, className }: CodeTabsProps) {
  const [at, setAt] = useState(tabs[0]?.label ?? ''),
    t = tabs.find((x) => x.label === at) ?? tabs[0];
  if (!t) return null;
  return (
    <div className={cn('grid min-w-0 gap-2', className)}>
      <Segmented
        size="sm"
        label={label}
        value={t.label}
        onValueChange={setAt}
        options={tabs.map((x) => ({ value: x.label, label: x.label }))}
        className="justify-self-start"
      />
      <CodeBlock key={t.label} title={t.label} code={t.code} lang={t.lang} maxHeight={maxHeight} />
    </div>
  );
}
export { CodeTabs as SdkExamples };
export interface CopyCommandProps {
  command: string;
  /** Turns `npx x` into the form of other package managers. */ managers?: boolean;
  className?: string;
}
const MANAGER = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' } as const;
/** One line to run in a terminal. */
export function CopyCommand({ command, managers = false, className }: CopyCommandProps) {
  const { copy, copied } = useCopy(),
    [m, setM] = useState<keyof typeof MANAGER>('npm'),
    text = managers ? command.replace(/^npx\b/, MANAGER[m]) : command;
  return (
    <div className={cn('min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}>
      {managers && (
        <div className="border-b border-g-line bg-g-raised px-2 py-1.5">
          <Segmented
            size="sm"
            label="Package manager"
            value={m}
            onValueChange={setM}
            options={(Object.keys(MANAGER) as (keyof typeof MANAGER)[]).map((x) => ({ value: x, label: x }))}
          />
        </div>
      )}
      <div className="flex items-center gap-2 py-1.5 pr-1.5 pl-4">
        <code
          tabIndex={0}
          className="min-w-0 flex-1 overflow-x-auto py-1 font-g-mono text-g-code whitespace-pre text-g-ink outline-none [scrollbar-width:thin]"
        >
          <span aria-hidden className="mr-2 text-g-faint select-none">
            $
          </span>
          {text}
        </code>
        <Button size="sm" variant="ghost" icon={copied ? 'check' : 'copy'} onClick={() => copy(text)}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}
