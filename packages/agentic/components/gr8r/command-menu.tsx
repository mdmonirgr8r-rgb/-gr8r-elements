'use client';
import { Dialog as D } from 'radix-ui';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface Command {
  id: string;
  label: string;
  group?: string;
  icon?: IconName;
  keywords?: string;
  shortcut?: string;
  onSelect: () => void;
}
export interface CommandMenuProps {
  commands: readonly Command[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** Key that opens it together with Ctrl or Command. An empty text turns it off. */ hotkey?: string;
  /** One more action that knows what was typed, for example a search elsewhere. It stands last. */
  fallback?: (query: string) => Command;
}
/** Finds any action by name. Fills the top of a phone screen, floats on larger ones. */
export function CommandMenu({
  commands,
  open,
  onOpenChange,
  placeholder = 'What do you want to do?',
  hotkey = 'k',
  fallback,
}: CommandMenuProps) {
  const id = useId(),
    [q, setQ] = useState(''),
    [at, setAt] = useState(0),
    list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hotkey) return;
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [hotkey, open, onOpenChange]);
  useEffect(() => {
    if (open) {
      setQ('');
      setAt(0);
    }
  }, [open]);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase(),
      w = t.split(/\s+/).filter(Boolean),
      rank = (c: Command) => (c.label.toLowerCase().startsWith(t) ? 0 : w.every((x) => c.label.toLowerCase().includes(x)) ? 1 : 2);
    const found = commands.filter((c) => w.every((x) => `${c.label} ${c.group ?? ''} ${c.keywords ?? ''}`.toLowerCase().includes(x)));
    if (w.length) found.sort((a, b) => rank(a) - rank(b));
    return t && fallback ? [...found, fallback(q.trim())] : found;
  }, [commands, q, fallback]);
  const groups = useMemo(() => {
      const m = new Map<string, Command[]>();
      for (const c of hits) m.set(c.group ?? '', [...(m.get(c.group ?? '') ?? []), c]);
      return [...m];
    }, [hits]),
    flat = groups.flatMap(([, l]) => l);
  useEffect(() => {
    list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [at]);
  const run = (c?: Command) => {
    if (c) {
      onOpenChange(false);
      c.onSelect();
    }
  };
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-(--g-z-overlay) animate-g-up bg-g-overlay" />
        <D.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 z-(--g-z-overlay) flex max-h-[80dvh] animate-g-in flex-col overflow-hidden rounded-b-g-xl bg-g-surface text-g-ink shadow-g-3 outline-none sm:top-[14vh] sm:left-1/2 sm:max-h-[60dvh] sm:w-[calc(100vw-32px)] sm:max-w-[560px] sm:-translate-x-1/2 sm:rounded-g-xl"
        >
          <D.Title className="sr-only">Commands</D.Title>
          <div className="flex items-center gap-2.5 border-b border-g-line px-4">
            <Icon name="search" size={17} className="text-g-faint" />
            <input
              autoFocus
              role="combobox"
              aria-label={placeholder}
              aria-expanded
              aria-controls={id}
              aria-activedescendant={flat[at] ? `${id}-${at}` : undefined}
              value={q}
              placeholder={placeholder}
              onChange={(e) => {
                setQ(e.target.value);
                setAt(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  if (flat.length) setAt((at + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  run(flat[at]);
                }
              }}
              className="h-13 min-w-0 flex-1 bg-transparent text-g-input outline-none placeholder:text-g-faint"
            />
          </div>
          <div ref={list} id={id} role="listbox" aria-label="Commands" className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {groups.map(([g, l]) => (
              <div key={g} role="group" aria-label={g || 'Commands'}>
                {g && (
                  <p aria-hidden className="px-2.5 pt-2.5 pb-1 text-g-caption text-g-muted">
                    {g}
                  </p>
                )}
                {l.map((c) => {
                  const i = flat.indexOf(c);
                  return (
                    <div
                      key={c.id}
                      id={`${id}-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={i === at}
                      onPointerMove={() => setAt(i)}
                      onClick={() => run(c)}
                      className={cn(
                        'flex min-h-9 cursor-pointer items-center gap-3 rounded-g-sm px-2.5 text-g-body-sm pointer-coarse:min-h-11',
                        i === at && 'bg-g-hover',
                      )}
                    >
                      {c.icon && <Icon name={c.icon} className="text-g-muted" />}
                      <span className="min-w-0 flex-1 truncate">{c.label}</span>
                      {c.shortcut && <kbd className="font-g-mono text-g-caption text-g-faint">{c.shortcut}</kbd>}
                    </div>
                  );
                })}
              </div>
            ))}
            {!flat.length && (
              <p role="status" className="px-3 py-8 text-center text-g-body-sm text-g-muted">
                Nothing matches “{q}”
              </p>
            )}
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export { CommandMenu as CommandPalette };
