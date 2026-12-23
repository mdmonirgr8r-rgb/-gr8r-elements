'use client';
import { useState, type ComponentType, type ReactNode } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { Drawer } from '@/components/gr8r/dialog';
import { Icon, type IconName } from '@/components/gr8r/icon';
import { cn } from '@/lib/gr8r/utils';

export interface NavItem {
  href: string;
  label: string;
  icon?: IconName;
  badge?: ReactNode;
}
export interface NavGroup {
  label?: string;
  items: readonly NavItem[];
}
/** Your router's link, for example the one of Next.js. A plain <a> when left out. */
export type LinkComponent = ComponentType<{
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  'aria-current'?: 'page';
  'aria-label'?: string;
  title?: string;
}>;
const Plain: LinkComponent = (p) => <a {...p} />;
export interface NavigationProps {
  groups: readonly NavGroup[];
  /** Address of the open page. */ current: string;
  label?: string;
  link?: LinkComponent;
  /** Icons only. */ collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}
/** Links in groups, for a sidebar or a drawer. */
export function Navigation({
  groups,
  current,
  label = 'Main',
  link: L = Plain,
  collapsed = false,
  onNavigate,
  className,
}: NavigationProps) {
  return (
    <nav aria-label={label} className={cn('grid gap-5', className)}>
      {groups.map((g, i) => (
        <div key={g.label ?? i}>
          {g.label && !collapsed && <p className="px-2.5 pb-1 text-g-caption text-g-muted">{g.label}</p>}
          <ul className="grid gap-px">
            {g.items.map((x) => {
              const on = x.href === current;
              return (
                <li key={x.href}>
                  <L
                    href={x.href}
                    onClick={onNavigate}
                    aria-current={on ? 'page' : undefined}
                    aria-label={collapsed ? x.label : undefined}
                    title={collapsed ? x.label : undefined}
                    className={cn(
                      'flex min-h-8 items-center gap-2.5 rounded-g-sm px-2.5 text-g-body-sm outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset pointer-coarse:min-h-11',
                      on ? 'bg-g-hover font-medium text-g-ink' : 'text-g-muted hover:bg-g-hover hover:text-g-ink',
                      collapsed && 'justify-center px-0',
                    )}
                  >
                    {x.icon && <Icon name={x.icon} className={on ? 'text-g-accent' : undefined} />}
                    {!collapsed && <span className="min-w-0 flex-1 truncate">{x.label}</span>}
                    {!collapsed && x.badge}
                  </L>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
export interface SidebarProps extends Omit<NavigationProps, 'className'> {
  /** Logo and name. */ header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}
/** The column of a desktop app. It folds to a rail of icons. */
export function DesktopSidebar({ header, footer, children, collapsed: folded, className, ...nav }: SidebarProps) {
  const [own, setOwn] = useState(folded ?? false);
  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col border-r border-g-line bg-g-raised transition-[width] duration-(--g-duration-base) ease-g-out',
        own ? 'w-(--g-size-rail)' : 'w-(--g-size-sidebar)',
        className,
      )}
    >
      <div className={cn('flex h-13 shrink-0 items-center gap-2', own ? 'justify-center' : 'pr-2 pl-4')}>
        {!own && <div className="min-w-0 flex-1">{header}</div>}
        <IconButton
          icon="sidebar"
          label={own ? 'Show names' : 'Icons only'}
          aria-expanded={!own}
          size="sm"
          onClick={() => setOwn(!own)}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {children}
        <Navigation {...nav} collapsed={own} />
      </div>
      {footer && !own && <div className="shrink-0 border-t border-g-line p-3">{footer}</div>}
    </aside>
  );
}
export interface MobileNavigationProps {
  items: readonly NavItem[];
  current: string;
  link?: LinkComponent;
  /** The rest of the pages, behind a menu button. */ more?: readonly NavGroup[];
  label?: string;
  className?: string;
}
/** Up to five main pages along the bottom of a phone. */
export function MobileNavigation({
  items,
  current,
  link: L = Plain,
  more,
  label = 'Main',
  className,
}: MobileNavigationProps) {
  const [open, setOpen] = useState(false),
    cell =
      'flex min-h-13 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] leading-4 font-medium outline-none focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset';
  return (
    <>
      <nav
        aria-label={label}
        className={cn('flex border-t border-g-line bg-g-surface pb-[env(safe-area-inset-bottom)]', className)}
      >
        {items.slice(0, more ? 4 : 5).map((x) => (
          <L
            key={x.href}
            href={x.href}
            aria-current={x.href === current ? 'page' : undefined}
            className={cn(cell, x.href === current ? 'text-g-accent' : 'text-g-muted')}
          >
            {x.icon && <Icon name={x.icon} size={20} />}
            <span className="max-w-full truncate px-1">{x.label}</span>
          </L>
        ))}
        {more && (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className={cn(cell, 'text-g-muted')}
          >
            <Icon name="menu" size={20} />
            More
          </button>
        )}
      </nav>
      {more && (
        <Drawer open={open} onOpenChange={setOpen} side="left" width="288px" title="Pages">
          <Navigation groups={more} current={current} link={L} label="All pages" onNavigate={() => setOpen(false)} />
        </Drawer>
      )}
    </>
  );
}
