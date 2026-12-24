'use client';
import { HoverCard as H } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { Avatar } from '@/components/gr8r/avatar';
import { Button } from '@/components/gr8r/button';
import { Checkbox } from '@/components/gr8r/form-controls';
import { Icon } from '@/components/gr8r/icon';
import { Dropdown, type MenuItem } from '@/components/gr8r/menu';
import { Popover } from '@/components/gr8r/popover';
import { useControlled } from '@/lib/gr8r/hooks';
import { cn, slot } from '@/lib/gr8r/utils';

export interface HoverCardProps { /** A link or a button. Its own click still works. */ trigger: ReactElement; children: ReactNode; side?: 'top' | 'right' | 'bottom' | 'left'; /** Milliseconds before it opens. */ delay?: number; className?: string }
/** More about a link, before it is opened. Put nothing here that is not also behind the link: a finger cannot hover. */
export function HoverCard({ trigger, children, side = 'bottom', delay = 350, className }: HoverCardProps) {
  return <H.Root openDelay={delay} closeDelay={120}><H.Trigger {...slot}>{trigger}</H.Trigger><H.Portal><H.Content side={side} sideOffset={6} collisionPadding={8} className={cn('z-(--g-z-popover) w-72 max-w-[calc(100vw-16px)] animate-g-in rounded-g-lg border border-g-line bg-g-surface p-4 font-g-sans text-g-body-sm text-g-ink shadow-g-2 outline-none', className)}>{children}</H.Content></H.Portal></H.Root>;
}
export interface FilterGroup { id: string; label: string; options: readonly { value: string; label: string; count?: number }[] }
export type FilterValue = Record<string, readonly string[]>;
export interface FilterMenuProps { groups: readonly FilterGroup[]; value?: FilterValue; defaultValue?: FilterValue; onValueChange?: (v: FilterValue) => void; label?: string; className?: string }
/** Several filters behind one button. What is on stands beside it and can be taken away with one press. */
export function FilterMenu({ groups, value, defaultValue = {}, onValueChange, label = 'Filter', className }: FilterMenuProps) {
  const [now, set] = useControlled<FilterValue>(value, defaultValue, onValueChange), flip = (g: string, v: string) => { const l = now[g] ?? []; set({ ...now, [g]: l.includes(v) ? l.filter((x) => x !== v) : [...l, v] }); }, on = groups.flatMap((g) => (now[g.id] ?? []).map((v) => ({ g: g.id, v, label: g.options.find((o) => o.value === v)?.label ?? v, group: g.label })));
  return <div className={cn('flex min-w-0 flex-wrap items-center gap-2', className)}><Popover label={label} trigger={<Button size="sm" variant="secondary" icon="filter">{label}{on.length > 0 && <span className="rounded-g-xs bg-g-accent px-1 text-[11px] leading-4 text-g-on-accent tabular-nums">{on.length}</span>}</Button>}><div className="grid gap-4">{groups.map((g) => <fieldset key={g.id}><legend className="mb-2 text-g-caption text-g-muted">{g.label}</legend><div className="grid gap-2 pointer-coarse:gap-0">{g.options.map((o) => <Checkbox key={o.value} checked={(now[g.id] ?? []).includes(o.value)} onCheckedChange={() => flip(g.id, o.value)} label={<span className="flex justify-between gap-6"><span>{o.label}</span>{o.count !== undefined && <span className="text-g-muted tabular-nums">{o.count}</span>}</span>} className="[&>span:last-child]:flex-1" />)}</div></fieldset>)}</div></Popover>{on.map((x) => <button key={x.g + x.v} type="button" aria-label={`${x.group} ${x.label}, remove the filter`} onClick={() => flip(x.g, x.v)} className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-g-md border border-g-line bg-g-raised px-2.5 text-g-caption outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:h-11"><span className="text-g-muted">{x.group}</span> {x.label}<Icon name="close" size={12} className="text-g-muted" /></button>)}{on.length > 1 && <Button size="sm" variant="ghost" onClick={() => set({})}>Clear all</Button>}</div>;
}
export interface ProfileMenuProps { name: string; detail?: string; image?: string; items: readonly MenuItem[]; /** Shows only the picture. */ compact?: boolean; className?: string }
/** Who is signed in, and what belongs to the account. */
export function ProfileMenu({ name, detail, image, items, compact, className }: ProfileMenuProps) {
  return <Dropdown label="Account" align={compact ? 'end' : 'start'} items={[{ heading: detail ?? name }, ...items]} trigger={<button type="button" className={cn('flex min-w-0 cursor-pointer items-center gap-2.5 rounded-g-md p-1.5 text-left outline-none hover:bg-g-hover focus-visible:ring-2 focus-visible:ring-g-focus data-[state=open]:bg-g-hover pointer-coarse:min-h-11', !compact && 'w-full', className)}><span aria-hidden className="contents"><Avatar name={name} src={image} size={28} /></span>{compact && <span className="sr-only">Account of {name}</span>}{!compact && <><span className="min-w-0 flex-1"><span className="block truncate text-g-label">{name}</span>{detail && <span className="block truncate text-g-caption text-g-muted">{detail}</span>}</span><Icon name="sort" size={14} className="text-g-muted" /></>}</button>} />;
}
