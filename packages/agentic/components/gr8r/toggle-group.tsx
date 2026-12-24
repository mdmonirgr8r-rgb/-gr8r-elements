'use client';
import { useState } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn } from '@/lib/gr8r/utils';

export interface ToggleGroupProps { label: string; options: readonly { value: string; label: string; icon?: IconName }[]; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (v: readonly string[]) => void; /** Shows only the icons. The labels stay for screen readers. */ iconOnly?: boolean; disabled?: boolean; className?: string }
/** Several settings that can each be on or off. For one of several, use a segmented control. */
export function ToggleGroup({ label, options, value, defaultValue = [], onValueChange, iconOnly, disabled, className }: ToggleGroupProps) {
  const [now, set] = useControlled<readonly string[]>(value, defaultValue, onValueChange);
  return <div role="group" aria-label={label} className={cn('inline-flex max-w-full flex-wrap gap-1', className)}>{options.map((o) => { const on = now.includes(o.value); return <button key={o.value} type="button" aria-pressed={on} disabled={disabled} aria-label={iconOnly ? o.label : undefined} title={iconOnly ? o.label : undefined} onClick={() => set(on ? now.filter((x) => x !== o.value) : [...now, o.value])} className={cn('inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-g-md border px-3 text-g-label outline-none transition-colors duration-(--g-duration-fast) focus-visible:ring-2 focus-visible:ring-g-focus disabled:pointer-events-none disabled:opacity-45 pointer-coarse:h-11 pointer-coarse:min-w-11', iconOnly && 'w-9 px-0', on ? 'border-g-ink bg-g-hover text-g-ink' : 'border-g-line text-g-muted hover:bg-g-hover hover:text-g-ink')}>{o.icon && <Icon name={o.icon} size={16} />}{!iconOnly && o.label}</button>; })}</div>;
}
export interface Reaction { emoji: string; label: string; count: number; /** The reader has chosen it. */ mine?: boolean }
export interface ReactionBarProps { reactions: readonly Reaction[]; onReact?: (label: string, on: boolean) => void; className?: string }
/** Short answers to a message. Counts change at once. */
export function ReactionBar({ reactions, onReact, className }: ReactionBarProps) {
  const [own, setOwn] = useState<Record<string, boolean>>({});
  return <div role="group" aria-label="Reactions" className={cn('flex flex-wrap gap-1.5', className)}>{reactions.map((r) => { const on = own[r.label] ?? !!r.mine, n = r.count + (on ? 1 : 0) - (r.mine ? 1 : 0); return <button key={r.label} type="button" aria-pressed={on} aria-label={`${r.label}, ${n}`} onClick={() => { setOwn({ ...own, [r.label]: !on }); onReact?.(r.label, !on); }} className={cn('inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-g-full border px-2.5 text-g-caption tabular-nums outline-none transition-[background-color,border-color,transform] duration-(--g-duration-fast) focus-visible:ring-2 focus-visible:ring-g-focus active:scale-[.96] pointer-coarse:h-11 pointer-coarse:px-3.5', on ? 'border-g-accent bg-g-accent-soft text-g-ink' : 'border-g-line text-g-muted hover:bg-g-hover')}><span aria-hidden className="text-[14px]">{r.emoji}</span>{n}</button>; })}</div>;
}
