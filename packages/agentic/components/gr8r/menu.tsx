'use client';
import { ContextMenu as C, DropdownMenu as D } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn, slot } from '@/lib/gr8r/utils';

export type MenuItem =
  | {
      label: string;
      icon?: IconName;
      /** Shown at the end, for example "Ctrl K". */ shortcut?: string;
      onSelect?: () => void;
      danger?: boolean;
      disabled?: boolean;
      /** A check mark. */ checked?: boolean;
    }
  | { separator: true }
  | { heading: string };
const PANEL =
  'z-(--g-z-popover) min-w-48 max-w-[calc(100vw-16px)] animate-g-in overflow-y-auto rounded-g-lg border border-g-line bg-g-surface p-1 shadow-g-2 outline-none';
const items = (list: readonly MenuItem[], M: typeof D | typeof C) =>
  list.map((x, i) => {
    if ('separator' in x) return <M.Separator key={i} className="mx-1 my-1 h-px bg-g-line" />;
    if ('heading' in x)
      return (
        <M.Label key={i} className="px-2.5 pt-2 pb-1 text-g-caption text-g-muted">
          {x.heading}
        </M.Label>
      );
    return (
      <M.Item
        key={i}
        disabled={x.disabled}
        onSelect={x.onSelect}
        className={cn(
          'flex min-h-8 cursor-pointer items-center gap-2.5 rounded-g-sm px-2.5 text-g-body-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-g-hover pointer-coarse:min-h-11',
          x.danger ? 'text-g-error data-[highlighted]:bg-g-error-soft' : 'text-g-ink',
        )}
      >
        {x.icon && <Icon name={x.icon} size={15} className={x.danger ? undefined : 'text-g-muted'} />}
        <span className="min-w-0 flex-1 truncate">{x.label}</span>
        {x.checked && <Icon name="check" size={14} label="Chosen" className="text-g-accent" />}
        {x.shortcut && <kbd className="font-g-mono text-g-caption text-g-faint">{x.shortcut}</kbd>}
      </M.Item>
    );
  });
export interface DropdownProps {
  trigger: ReactElement;
  items: readonly MenuItem[];
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Name of the menu for screen readers. */ label?: string;
}
/** Actions behind a button. */
export function Dropdown({ trigger, items: list, align = 'end', side = 'bottom', label }: DropdownProps) {
  return (
    <D.Root>
      <D.Trigger {...slot}>{trigger}</D.Trigger>
      <D.Portal>
        <D.Content
          aria-label={label}
          align={align}
          side={side}
          sideOffset={5}
          collisionPadding={8}
          className={cn(PANEL, 'max-h-(--radix-dropdown-menu-content-available-height)')}
        >
          {items(list, D)}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export interface ContextMenuProps {
  children: ReactNode;
  items: readonly MenuItem[];
  className?: string;
}
/** Actions on right click, the menu key, or a long press. */
export function Menu({ children, items: list, className }: ContextMenuProps) {
  return (
    <C.Root>
      <C.Trigger {...slot}>
        <div className={className}>{children}</div>
      </C.Trigger>
      <C.Portal>
        <C.Content collisionPadding={8} className={cn(PANEL, 'max-h-(--radix-context-menu-content-available-height)')}>
          {items(list, C)}
        </C.Content>
      </C.Portal>
    </C.Root>
  );
}
