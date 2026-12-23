'use client';
import { Tabs as T } from 'radix-ui';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface TabItem {
  value: string;
  label: string;
  icon?: IconName;
  count?: number;
  content?: ReactNode;
  disabled?: boolean;
}
export interface TabsProps {
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Name of the group for screen readers. */ label: string;
  className?: string;
  panelClassName?: string;
}
/** The bar scrolls sideways when there are more tabs than room. */
export function Tabs({ items, value, defaultValue, onValueChange, label, className, panelClassName }: TabsProps) {
  return (
    <T.Root
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={onValueChange}
      className={cn('min-w-0', className)}
    >
      <T.List aria-label={label} className="flex gap-1 overflow-x-auto border-b border-g-line [scrollbar-width:none]">
        {items.map((t) => (
          <T.Trigger
            key={t.value}
            value={t.value}
            disabled={t.disabled}
            className="relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-t-g-sm px-2.5 text-g-label text-g-muted outline-none after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-g-full hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset disabled:opacity-45 data-[state=active]:text-g-ink data-[state=active]:after:bg-g-accent pointer-coarse:h-11"
          >
            {t.icon && <Icon name={t.icon} size={15} />}
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-g-full bg-g-sunken px-1.5 text-g-caption text-g-muted tabular-nums">
                {t.count}
              </span>
            )}
          </T.Trigger>
        ))}
      </T.List>
      {items.map(
        (t) =>
          t.content !== undefined && (
            <T.Content
              key={t.value}
              value={t.value}
              className={cn('pt-4 outline-none focus-visible:ring-2 focus-visible:ring-g-focus', panelClassName)}
            >
              {t.content}
            </T.Content>
          ),
      )}
    </T.Root>
  );
}
export interface SegmentedProps<V extends string> {
  options: readonly {
    value: V;
    label: string;
    icon?: IconName;
    /** Shows only the icon. The label stays for screen readers. */ iconOnly?: boolean;
  }[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (v: V) => void;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}
/** A choice between a few settings. */
export function Segmented<V extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  size = 'md',
  className,
}: SegmentedProps<V>) {
  const [now, set] = useControlled<V>(value, defaultValue ?? options[0].value, onValueChange);
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = (i + d + options.length) % options.length;
    set(options[k].value);
    (e.currentTarget.parentElement!.children[k] as HTMLElement).focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex max-w-full items-center overflow-x-auto rounded-g-md bg-g-sunken p-0.5 [scrollbar-width:none]',
        className,
      )}
    >
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === now}
          aria-label={o.iconOnly ? o.label : undefined}
          title={o.iconOnly ? o.label : undefined}
          tabIndex={o.value === now ? 0 : -1}
          onClick={() => set(o.value)}
          onKeyDown={(e) => move(e, i)}
          className={cn(
            'flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-g-sm px-2.5 text-g-label whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset pointer-coarse:h-10',
            size === 'sm' ? 'h-[26px] text-g-caption font-medium' : 'h-8',
            o.value === now ? 'bg-g-surface text-g-ink shadow-g-1' : 'text-g-muted hover:text-g-ink',
          )}
        >
          {o.icon && <Icon name={o.icon} size={15} />}
          {!o.iconOnly && o.label}
        </button>
      ))}
    </div>
  );
}
