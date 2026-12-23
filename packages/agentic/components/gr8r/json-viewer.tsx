'use client';
import { useMemo, useState } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { SyntaxHighlight } from '@/components/gr8r/code-block';
import { Icon } from '@/components/gr8r/icon';
import { Segmented } from '@/components/gr8r/tabs';
import { useCopy } from '@/lib/gr8r/hooks';
import { cn, stringify } from '@/lib/gr8r/utils';

export interface JsonTreeProps {
  value: unknown;
  /** Levels that start open. */ depth?: number;
  /** Entries of one level before "Show more". */ limit?: number;
  /** Marks keys and values that contain it. */ query?: string;
  label?: string;
  className?: string;
}
const isBranch = (v: unknown): v is object => !!v && typeof v === 'object';
const leaf = (v: unknown) =>
  (typeof v === 'string'
    ? ['text-g-success', `"${v}"`]
    : typeof v === 'number' || typeof v === 'bigint'
      ? ['text-g-waiting', String(v)]
      : typeof v === 'boolean' || v === null
        ? ['text-g-thinking', String(v)]
        : ['text-g-muted', String(v)]) as [string, string];
function Mark({ text, q }: { text: string; q?: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  return i < 0 ? (
    <>{text}</>
  ) : (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-g-waiting-soft text-g-waiting">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
function Node({
  name,
  value,
  level,
  depth,
  limit,
  q,
  path,
}: {
  name?: string;
  value: unknown;
  level: number;
  depth: number;
  limit: number;
  q?: string;
  path: readonly object[];
}) {
  const branch = isBranch(value),
    loop = branch && path.includes(value),
    [open, setOpen] = useState(level < depth),
    [n, setN] = useState(limit),
    [long, setLong] = useState(false);
  const key = name !== undefined && (
      <span className="text-g-running">
        <Mark text={name} q={q} />
        <span className="text-g-faint">: </span>
      </span>
    ),
    pad = { paddingLeft: level * 14 };
  if (!branch || loop) {
    const [c, t] = loop ? ['text-g-muted', '[Circular]'] : leaf(value),
      cut = !long && t.length > 240;
    return (
      <li role="treeitem" aria-selected={false} style={pad} className="py-px pl-4">
        <span className="ml-[18px] inline break-words">
          {key}
          <span className={c}>
            <Mark text={cut ? `${t.slice(0, 240)}…` : t} q={q} />
          </span>
          {cut && (
            <button
              type="button"
              onClick={() => setLong(true)}
              className="ml-2 cursor-pointer text-g-muted underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
            >
              Show all {t.length.toLocaleString('en-US')} characters
            </button>
          )}
        </span>
      </li>
    );
  }
  const list = Array.isArray(value),
    entries = Object.entries(value),
    sum = list
      ? `${entries.length} ${entries.length === 1 ? 'item' : 'items'}`
      : `${entries.length} ${entries.length === 1 ? 'key' : 'keys'}`;
  return (
    <li role="treeitem" aria-selected={false} aria-expanded={open}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={pad}
        className="flex w-full cursor-pointer items-baseline gap-1 rounded-g-xs py-px text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset pointer-coarse:py-2"
      >
        <Icon
          name="chevron-right"
          size={12}
          className={cn(
            'translate-y-0.5 text-g-faint transition-transform duration-(--g-duration-fast)',
            open && 'rotate-90',
          )}
        />
        <span className="min-w-0 break-words">
          {key}
          <span className="text-g-muted">
            {list ? '[' : '{'}
            {!open && <span className="px-1 text-g-faint">{sum}</span>}
            {!open && (list ? ']' : '}')}
          </span>
        </span>
      </button>
      {open && (
        <ul role="group">
          {entries.slice(0, n).map(([k, v]) => (
            <Node
              key={k}
              name={list ? undefined : k}
              value={v}
              level={level + 1}
              depth={depth}
              limit={limit}
              q={q}
              path={[...path, value]}
            />
          ))}
          {entries.length > n && (
            <li role="none" style={{ paddingLeft: (level + 1) * 14 + 18 }}>
              <button
                type="button"
                onClick={() => setN(n + limit * 4)}
                className="cursor-pointer py-0.5 text-g-muted underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-g-focus"
              >
                Show {Math.min(limit * 4, entries.length - n).toLocaleString('en-US')} more of{' '}
                {entries.length.toLocaleString('en-US')}
              </button>
            </li>
          )}
          <li role="none" aria-hidden style={{ paddingLeft: level * 14 + 16 }} className="text-g-muted">
            {list ? ']' : '}'}
          </li>
        </ul>
      )}
    </li>
  );
}
/** Data that opens level by level. Large lists arrive in parts, circular values are named. */
export function JsonTree({ value, depth = 2, limit = 50, query, label = 'Data', className }: JsonTreeProps) {
  return (
    <ul role="tree" aria-label={label} className={cn('min-w-0 font-g-mono text-g-code', className)}>
      <Node value={value} level={0} depth={depth} limit={limit} q={query || undefined} path={[]} />
    </ul>
  );
}
export interface JsonViewerProps {
  value: unknown;
  title?: string;
  defaultView?: 'tree' | 'text';
  maxHeight?: number;
  /** A search field for large data. */ searchable?: boolean;
  depth?: number;
  className?: string;
}
export function JsonViewer({
  value,
  title = 'JSON',
  defaultView = 'tree',
  maxHeight = 360,
  searchable = false,
  depth,
  className,
}: JsonViewerProps) {
  const [view, setView] = useState(defaultView),
    [q, setQ] = useState(''),
    { copy, copied } = useCopy(),
    text = useMemo(() => stringify(value), [value]);
  return (
    <section
      aria-label={title}
      className={cn('@container min-w-0 overflow-hidden rounded-g-lg border border-g-line bg-g-surface', className)}
    >
      <header className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1 border-b border-g-line bg-g-raised py-1 pr-1.5 pl-4">
        <h4 className="min-w-0 flex-1 truncate text-g-label text-g-ink">{title}</h4>
        {searchable && (
          <input
            type="search"
            aria-label={`Find in ${title}`}
            placeholder="Find"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setView('tree');
            }}
            className="h-7 w-28 rounded-g-sm border border-g-line-strong bg-g-surface px-2 text-g-input outline-none focus-visible:ring-1 focus-visible:ring-g-focus pointer-coarse:h-10"
          />
        )}
        <Segmented
          size="sm"
          label="Show as"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'tree', label: 'Tree' },
            { value: 'text', label: 'Text' },
          ]}
        />
        <IconButton
          size="sm"
          icon={copied ? 'check' : 'copy'}
          label={copied ? 'Copied' : 'Copy JSON'}
          onClick={() => copy(text)}
        />
      </header>
      <div
        tabIndex={0}
        role="group"
        aria-label={`${title}, content`}
        style={{ maxHeight }}
        className="overflow-auto py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset"
      >
        {view === 'tree' ? (
          <JsonTree
            key={q ? 'find' : 'all'}
            value={value}
            depth={q ? 9 : depth}
            query={q}
            label={title}
            className="px-3"
          />
        ) : (
          <SyntaxHighlight code={text.length > 200_000 ? `${text.slice(0, 200_000)}\n…` : text} lang="json" wrap />
        )}
      </div>
    </section>
  );
}
