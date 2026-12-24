import type { HTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

const NAMES: Record<string, string> = { mod: 'Ctrl', enter: 'Enter', esc: 'Esc', up: '↑', down: '↓', left: '←', right: '→', shift: 'Shift' };
export interface KbdProps { /** Keys pressed together, for example `['mod', 'K']`. */ keys: readonly string[]; size?: 'sm' | 'md'; className?: string }
/** Keys as they stand on the keyboard. */
export function Kbd({ keys, size = 'md', className }: KbdProps) {
  return <span className={cn('inline-flex items-center gap-1', className)}>{keys.map((k, i) => <kbd key={i} className={cn('inline-grid place-items-center rounded-g-xs border border-g-line bg-g-raised px-1.5 font-g-sans text-g-muted', size === 'sm' ? 'h-[18px] min-w-[18px] text-[11px]' : 'h-6 min-w-6 text-g-caption')}>{NAMES[k] ?? k}</kbd>)}</span>;
}
export interface SeparatorProps { /** Words in the middle of the line. */ label?: string; vertical?: boolean; className?: string }
/** Divides two groups. Use space first, a line when space is not enough. */
export function Separator({ label, vertical, className }: SeparatorProps) {
  if (vertical) return <span role="separator" aria-orientation="vertical" className={cn('inline-block w-px self-stretch bg-g-line', className)} />;
  return <div role="separator" aria-label={label} className={cn('flex w-full items-center gap-3 text-g-caption text-g-muted', className)}><span className="h-px flex-1 bg-g-line" />{label && <><span aria-hidden>{label}</span><span className="h-px flex-1 bg-g-line" /></>}</div>;
}
export interface SpinnerProps { /** Read aloud. */ label?: string; size?: number; /** Shows the label beside it. */ visible?: boolean; className?: string }
/** Something short is loading. For longer work use Progress or a thinking state, which say what happens. */
export function Spinner({ label = 'Loading', size = 18, visible, className }: SpinnerProps) {
  return <span role="status" className={cn('inline-flex items-center gap-2 text-g-body-sm text-g-muted', className)}><svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className="animate-g-spin"><circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity=".22" strokeWidth="2.4" /><path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg><span className={visible ? '' : 'sr-only'}>{label}</span></span>;
}
export interface Crumb { label: string; href?: string; icon?: IconName }
export interface BreadcrumbProps { items: readonly Crumb[]; /** Steps shown before the middle is folded away. */ max?: number; onNavigate?: (c: Crumb) => void; className?: string }
/** The way back up. Long paths fold their middle into one step that lists it. */
export function Breadcrumb({ items, max = 4, onNavigate, className }: BreadcrumbProps) {
  const fold = items.length > max, first = fold ? items.slice(0, 1) : items.slice(0, -1), hidden = fold ? items.slice(1, -(max - 2)) : [], rest = fold ? items.slice(-(max - 2)) : items.slice(-1);
  const link = (c: Crumb, last: boolean): ReactNode => last ? <span aria-current="page" className="min-w-0 truncate font-medium text-g-ink">{c.label}</span> : <a href={c.href ?? '#'} onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(c); } }} className="inline-flex min-w-0 items-center gap-1.5 truncate rounded-g-xs text-g-muted outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:py-3">{c.icon && <Icon name={c.icon} size={14} />}{c.label}</a>;
  const sep = <Icon name="chevron-right" size={12} className="text-g-faint" />;
  return <nav aria-label="Breadcrumb" className={cn('text-g-body-sm', className)}><ol className="flex min-w-0 flex-wrap items-center gap-1.5">{first.map((c) => <li key={c.label} className="flex min-w-0 items-center gap-1.5">{link(c, false)}{sep}</li>)}{fold && <li className="flex items-center gap-1.5"><details className="relative"><summary aria-label={`${hidden.length} more steps`} className="cursor-pointer list-none rounded-g-xs px-1 text-g-muted outline-none hover:text-g-ink focus-visible:ring-2 focus-visible:ring-g-focus pointer-coarse:py-3">…</summary><ul className="absolute top-full left-0 z-10 mt-1 grid min-w-40 gap-0.5 rounded-g-md border border-g-line bg-g-surface p-1 shadow-g-2">{hidden.map((c) => <li key={c.label} className="rounded-g-sm px-2 py-1.5 hover:bg-g-hover">{link(c, false)}</li>)}</ul></details>{sep}</li>}{rest.map((c, i) => <li key={c.label} className="flex min-w-0 items-center gap-1.5">{link(c, i === rest.length - 1)}{i < rest.length - 1 && sep}</li>)}</ol></nav>;
}
export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> { /** Names the region, so it can be reached with the keyboard. */ label: string; height?: number; horizontal?: boolean }
/** A region that scrolls, with soft edges that show there is more. It uses the scrollbar of the system. */
export function ScrollArea({ label, height = 240, horizontal, className, children, ...rest }: ScrollAreaProps) {
  const mask = `linear-gradient(to ${horizontal ? 'right' : 'bottom'}, transparent, #000 14px, #000 calc(100% - 14px), transparent)`;
  return <div role="region" aria-label={label} tabIndex={0} className={cn('overscroll-contain rounded-g-md outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-g-focus', horizontal ? 'overflow-x-auto px-3.5' : 'overflow-y-auto py-3.5', className)} style={{ maxHeight: horizontal ? undefined : height, maskImage: mask }} {...rest}>{children}</div>;
}
