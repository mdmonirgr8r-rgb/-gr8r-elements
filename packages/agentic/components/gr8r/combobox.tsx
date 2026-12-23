'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { Input, useField } from '@/components/gr8r/input';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface ComboboxOption {
  value: string;
  label: string;
  icon?: IconName;
  hint?: string;
  /** More words to find it by. */ keywords?: string;
}
export interface ComboboxProps {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  loading?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
}
/** A field that filters a list while you type. Arrow keys move, Enter chooses, Escape closes. */
export function Combobox({
  options,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Search',
  emptyText = 'Nothing matches',
  loading = false,
  disabled,
  'aria-label': label,
  className,
}: ComboboxProps) {
  const id = useId(),
    f = useField(),
    [now, set] = useControlled(value, defaultValue, onValueChange),
    chosen = options.find((o) => o.value === now);
  const [open, setOpen] = useState(false),
    [q, setQ] = useState(''),
    [at, setAt] = useState(0),
    box = useRef<HTMLDivElement>(null),
    list = useRef<HTMLUListElement>(null);
  const hits = useMemo(() => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    return options.filter((o) =>
      w.every((x) => `${o.label} ${o.hint ?? ''} ${o.keywords ?? ''}`.toLowerCase().includes(x)),
    );
  }, [options, q]);
  useEffect(() => {
    setAt(0);
  }, [q]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener('pointerdown', out);
    return () => removeEventListener('pointerdown', out);
  }, [open]);
  useEffect(() => {
    if (open) list.current?.children[at]?.scrollIntoView?.({ block: 'nearest' });
  }, [at, open]);
  const pick = (o?: ComboboxOption) => {
    if (!o) return;
    set(o.value);
    setOpen(false);
    setQ('');
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return setOpen(true);
      setAt((i) => (hits.length ? (i + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length : 0));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      pick(hits[at]);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setQ('');
    } else if (e.key === 'Tab') setOpen(false);
  };
  return (
    <div ref={box} className={cn('relative', className)}>
      <Input
        id={f.id}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-l`}
        aria-autocomplete="list"
        aria-activedescendant={open && hits[at] ? `${id}-${at}` : undefined}
        autoComplete="off"
        disabled={disabled}
        icon={!open && chosen?.icon ? chosen.icon : 'search'}
        placeholder={chosen && open ? chosen.label : placeholder}
        value={open ? q : (chosen?.label ?? '')}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={key}
        trailing={
          <Icon
            name={loading ? 'loader' : 'chevron-down'}
            size={14}
            className={cn('pointer-events-none mr-1.5 text-g-faint', loading && 'animate-g-spin')}
          />
        }
      />
      {open && (
        <div className="absolute inset-x-0 top-full z-(--g-z-popover) mt-1.5 animate-g-in overflow-hidden rounded-g-lg border border-g-line bg-g-surface shadow-g-2">
          <ul
            ref={list}
            id={`${id}-l`}
            role="listbox"
            aria-label={label ?? 'Options'}
            className="max-h-64 overflow-y-auto p-1"
          >
            {hits.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={o.value === now}
                onPointerMove={() => setAt(i)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  pick(o);
                }}
                className={cn(
                  'flex min-h-8 cursor-pointer items-center gap-2 rounded-g-sm px-2.5 py-1 text-g-body-sm text-g-ink pointer-coarse:min-h-11',
                  i === at && 'bg-g-hover',
                )}
              >
                {o.icon && <Icon name={o.icon} className="text-g-muted" />}
                <span className="min-w-0 flex-1">
                  {o.label}
                  {o.hint && <span className="block text-g-caption text-g-muted">{o.hint}</span>}
                </span>
                {o.value === now && <Icon name="check" size={14} className="text-g-accent" />}
              </li>
            ))}
          </ul>
          {!hits.length && (
            <p role="status" className="px-3.5 pb-3 text-g-body-sm text-g-muted">
              {loading ? 'Loading' : emptyText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
