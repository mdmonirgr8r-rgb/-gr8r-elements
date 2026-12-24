'use client';
import { useState, type ReactNode } from 'react';
import { IconButton } from '@/components/gr8r/button';
import { Drawer } from '@/components/gr8r/dialog';
import { Icon } from '@/components/gr8r/icon';
import { Navigation, type LinkComponent, type NavGroup } from '@/components/gr8r/navigation';
import { cn } from '@/lib/gr8r/utils';

export interface AppShellProps {
  /** `flat`: a sidebar with a line. `floating`: the sidebar is a panel of its own. `inset`: the page is a panel on a quiet ground. `island`: a small bar on top, for pages with few goals. */
  variant?: 'flat' | 'floating' | 'inset' | 'island';
  brand: ReactNode;
  groups: readonly NavGroup[];
  /** Address of the open page. */ current: string;
  title?: ReactNode;
  description?: ReactNode;
  /** Above the title, for example a breadcrumb. */ before?: ReactNode;
  actions?: ReactNode;
  /** Below the navigation, for example the account. */ footer?: ReactNode;
  /** Between the navigation and the account, for example what runs now. */ live?: ReactNode;
  /** A second column beside the first, for example a list of chats. */ second?: ReactNode;
  /** A column on the right, for details. It moves below the page on small screens. */ aside?: ReactNode;
  /** The page reaches its edges and fills the height, for chats, maps and tables. */ flush?: boolean;
  /** Your router's link. */ link?: LinkComponent;
  children: ReactNode;
  className?: string;
}
/** The frame of an app: navigation, title, page and details. On a phone the navigation is a drawer. */
export function AppShell({ variant = 'flat', brand, groups, current, title, description, before, actions, footer, live, second, aside, flush, link, children, className }: AppShellProps) {
  const [open, setOpen] = useState(false), island = variant === 'island', nav = <Navigation groups={groups} current={current} link={link} onNavigate={() => setOpen(false)} />;
  /* One quiet bar for every page: where you are on the left, what you can do on the right. */
  const head = (title || actions) && <header className={cn('flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-b border-g-line px-4 py-3 md:px-6', !flush && 'sticky top-0 z-(--g-z-raised) bg-g-bg/90 backdrop-blur-md')}><div className="min-w-0 flex-1 basis-56">{before && <div className="mb-1">{before}</div>}{title && <h2 className="text-g-h5 break-words">{title}</h2>}{description && <p className="text-g-caption text-g-muted">{description}</p>}</div>{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}</header>;
  return (
    <div className={cn('flex h-dvh min-h-0 flex-col overflow-hidden text-g-ink md:flex-row', variant === 'flat' ? 'bg-g-bg' : 'bg-g-well [--g-muted:var(--g-muted-well)] [--g-faint:var(--g-muted-well)]', island && 'md:flex-col', className)}>
      <div className="flex h-13 shrink-0 items-center gap-2 border-b border-g-line bg-g-bg px-3 md:hidden"><IconButton variant="ghost" icon="menu" label="Open the menu" onClick={() => setOpen(true)} /><div className="min-w-0 flex-1">{brand}</div></div>
      <Drawer open={open} onOpenChange={setOpen} side="left" width="300px" title="Menu">{nav}{footer && <div className="mt-6 border-t border-g-line pt-3">{footer}</div>}</Drawer>
      {island ? <div className="hidden shrink-0 justify-center px-4 pt-2.5 md:flex"><div className="flex h-13 max-w-full items-center gap-2 rounded-g-full border border-g-line bg-g-surface pr-2 pl-4">{brand}<span className="mx-1 h-5 w-px bg-g-line" /><nav aria-label="Main"><ul className="flex">{groups.flatMap((g) => g.items).slice(0, 6).map((i) => { const L = link ?? 'a'; return <li key={i.href}><L href={i.href} aria-current={i.href === current ? 'page' : undefined} className={cn('flex h-9 items-center gap-2 rounded-g-full px-3 text-g-label outline-none focus-visible:ring-2 focus-visible:ring-g-focus', i.href === current ? 'bg-g-hover' : 'text-g-muted hover:text-g-ink')}>{i.icon && <Icon name={i.icon} size={15} />}{i.label}</L></li>; })}</ul></nav>{footer && <><span className="mx-1 h-5 w-px bg-g-line" />{footer}</>}</div></div>
        : <aside className={cn('hidden w-(--g-size-sidebar) shrink-0 flex-col md:flex', variant === 'flat' && 'border-r border-g-line', variant === 'floating' && 'g-plate m-2.5 mr-0 rounded-g-xl!')}><div className="flex h-14 shrink-0 items-center px-4">{brand}</div><div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">{nav}</div>{(live || footer) && <div className={cn('p-2', variant === 'flat' && 'border-t border-g-line')}>{live}{footer}</div>}</aside>}
      {second && <div className={cn('hidden w-60 shrink-0 overflow-y-auto lg:block', variant === 'flat' ? 'border-r border-g-line' : 'py-3')}>{second}</div>}
      <main className={cn('@container/main flex min-h-0 min-w-0 flex-1', variant === 'inset' && 'g-plate rounded-none! bg-g-bg! md:m-2.5 md:ml-0 md:overflow-hidden md:rounded-g-xl!', island && 'g-plate bg-g-bg! md:m-2.5 md:overflow-hidden md:rounded-g-xl! max-md:rounded-none!')}>
        <div tabIndex={flush ? undefined : 0} className={cn('flex min-w-0 flex-1 flex-col outline-none', !flush && 'overflow-y-auto focus-visible:ring-2 focus-visible:ring-g-focus focus-visible:ring-inset')}>{flush ? <>{head}<div className="flex min-h-0 flex-1 flex-col">{children}</div></> : <>{head}<div className={cn('mx-auto w-full p-4 md:p-6', island ? 'max-w-5xl' : 'max-w-[1240px]')}>{children}{aside && <div className="mt-6 xl:hidden">{aside}</div>}</div></>}</div>
        {aside && <aside aria-label="Details" className="hidden w-80 shrink-0 overflow-y-auto border-l border-g-line p-5 xl:block">{aside}</aside>}
      </main>
    </div>
  );
}
export interface SettingsSectionProps { title: string; description?: ReactNode; children: ReactNode; /** Buttons at the end. */ footer?: ReactNode; /** For things that cannot be taken back. */ danger?: boolean; className?: string }
/** One topic of a settings page: its words on the left, its controls on the right. */
export function SettingsSection({ title, description, children, footer, danger, className }: SettingsSectionProps) {
  return <section className={cn('@container border-t border-g-line py-7 first:border-0 first:pt-0', className)}><div className="grid gap-x-10 gap-y-4 @2xl:grid-cols-[240px_minmax(0,1fr)]"><div><h3 className={cn('text-g-h6', danger && 'text-g-error')}>{title}</h3>{description && <p className="mt-1 text-g-body-sm text-g-muted">{description}</p>}</div><div className="min-w-0"><div className="grid gap-4">{children}</div>{footer && <div className="mt-5 flex flex-wrap gap-2">{footer}</div>}</div></div></section>;
}
export interface SettingRowProps { label: ReactNode; hint?: ReactNode; /** The control on the right. */ children: ReactNode; className?: string }
/** A line of a settings page. */
export function SettingRow({ label, hint, children, className }: SettingRowProps) {
  return <div className={cn('flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-g-line pb-4 last:border-0 last:pb-0', className)}><div className="min-w-0 flex-1 basis-48"><p className="text-g-label">{label}</p>{hint && <p className="text-g-caption text-g-muted">{hint}</p>}</div><div className="shrink-0">{children}</div></div>;
}
