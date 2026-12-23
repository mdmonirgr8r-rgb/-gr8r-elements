'use client';
import { useState } from 'react';
import { AgentAvatar } from '@/components/gr8r/agent-avatar';
import { Icon } from '@/components/gr8r/icon';
import { Popover } from '@/components/gr8r/popover';
import { useControlled } from '@/lib/gr8r/hooks';
import { STATUS, type Agent } from '@/lib/gr8r/types';
import { cn } from '@/lib/gr8r/utils';

export interface AgentSwitcherProps {
  agents: readonly Agent[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** A search field appears from this many agents. */ searchFrom?: number;
  onCreate?: () => void;
  className?: string;
}
/** Changes the agent you talk to. */
export function AgentSwitcher({
  agents,
  value,
  defaultValue,
  onValueChange,
  searchFrom = 7,
  onCreate,
  className,
}: AgentSwitcherProps) {
  const [now, set] = useControlled(value, defaultValue ?? agents[0]?.id ?? '', onValueChange),
    [open, setOpen] = useState(false),
    [q, setQ] = useState(''),
    cur = agents.find((a) => a.id === now),
    hits = agents.filter((a) => `${a.name} ${a.role ?? ''}`.toLowerCase().includes(q.toLowerCase()));
  const move = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const l = [...e.currentTarget.querySelectorAll('button')],
      i = l.indexOf(document.activeElement as HTMLButtonElement);
    l[(i + d + l.length) % l.length]?.focus();
  };
  return (
    <Popover
      label="Choose an agent"
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setQ('');
      }}
      className="w-80 p-1.5"
      trigger={
        <button
          type="button"
          aria-label={`Agent: ${cur?.name ?? 'none'}`}
          className={cn(
            'flex min-w-0 max-w-full cursor-pointer items-center gap-2.5 rounded-g-md border border-g-line-strong bg-g-surface py-1.5 pr-2.5 pl-1.5 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus',
            className,
          )}
        >
          {cur && <AgentAvatar agent={cur} size={28} decorative />}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-g-label text-g-ink">{cur?.name ?? 'Choose an agent'}</span>
          </span>
          <Icon name="chevron-down" size={14} className="text-g-faint" />
        </button>
      }
    >
      {agents.length >= searchFrom && (
        <input
          autoFocus
          aria-label="Find an agent"
          placeholder="Find an agent"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mb-1 h-9 w-full rounded-g-sm bg-g-sunken px-3 text-g-input outline-none placeholder:text-g-faint focus-visible:ring-2 focus-visible:ring-g-focus"
        />
      )}
      <ul onKeyDown={move} className="max-h-80 overflow-y-auto">
        {hits.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              aria-current={a.id === now || undefined}
              onClick={() => {
                set(a.id);
                setOpen(false);
              }}
              className="flex w-full cursor-pointer items-center gap-3 rounded-g-sm p-2 text-left outline-none hover:bg-g-hover focus-visible:bg-g-hover"
            >
              <AgentAvatar agent={a} size={32} status={a.status} decorative />
              <span className="min-w-0 flex-1">
                <span className="block text-g-label break-words text-g-ink">{a.name}</span>
                <span className="block truncate text-g-caption text-g-muted">
                  {a.role ?? (a.status && STATUS[a.status].label)}
                </span>
              </span>
              {a.id === now && <Icon name="check" size={15} className="text-g-accent" />}
            </button>
          </li>
        ))}
        {!hits.length && <li className="px-2.5 py-4 text-g-body-sm text-g-muted">No agent is called “{q}”</li>}
      </ul>
      {onCreate && (
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onCreate();
          }}
          className="mt-1 flex min-h-10 w-full cursor-pointer items-center gap-2.5 border-t border-g-line px-2.5 pt-1 text-g-body-sm text-g-ink outline-none hover:text-g-accent focus-visible:text-g-accent"
        >
          <Icon name="plus" size={15} />
          New agent
        </button>
      )}
    </Popover>
  );
}
