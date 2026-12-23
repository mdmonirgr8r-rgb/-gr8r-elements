'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { I } from '../ui';
import { useStart } from './pages/shared';
/** One group for each job, so finding work, designing and sending never mix. */
const GROUPS = [
  ['Workspace', [['', 'Overview', 'home'], ['/recent', 'Recent emails', 'clock'], ['/designs', 'All emails', 'mail'], ['/drafts', 'Drafts', 'edit'], ['/templates', 'Templates', 'template'], ['/collections', 'Collections', 'folder']]],
  ['Design', [['/brand', 'Brand kit', 'palette'], ['/blocks', 'Saved blocks', 'bookmark'], ['/assets', 'Assets', 'image']]],
  ['AI and automation', [['/setup', 'Free setup', 'sliders'], ['/ai', 'AI Studio', 'ai-sparkle'], ['/integrations', 'Integrations', 'plug'], ['/campaigns', 'Campaigns', 'send']]],
  ['Other tools', [['/graphics', 'Social graphics', 'megaphone']]],
] as const;
const here = (path: string, p: string) => (p ? path === p || path.startsWith(`${p}/`) : path === '');
/** Navigation of the email workspace: a column on wide screens, a strip on small ones. */
export function WorkspaceNav() {
  const path = usePathname().replace('/marketing', ''), strip = useRef<HTMLElement>(null), { busy, start } = useStart();
  useEffect(() => { const n = strip.current, a = n?.querySelector<HTMLElement>('[aria-current]'); if (n && a) n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; }, [path]);
  return <><aside aria-label="Email workspace" className="sticky top-14 hidden h-[calc(100dvh-56px)] w-[208px] shrink-0 flex-col overflow-y-auto border-r border-line px-3 py-4 lg:flex"><button className="btn w-full bg-accent text-white hover:bg-[#d92d0a]" disabled={!!busy} onClick={() => start({})}><I n="plus" size={15} />{busy ? 'Opening' : 'New email'}</button><nav aria-label="Marketing">{GROUPS.map(([g, l]) => <div key={g} role="group" aria-label={g} className="mt-5"><p aria-hidden className="px-2 pb-1 text-xs text-muted">{g}</p><div className="grid gap-px">{l.map(([p, n, ic]) => { const on = here(path, p); return <Link key={p} href={`/marketing${p}`} aria-current={on ? 'page' : undefined} className={`flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors ${on ? 'bg-accent-soft font-medium text-ink' : 'text-[#4a4a4a] hover:bg-subtle hover:text-ink'}`}><I n={ic} size={16} color={on ? '#fe370b' : undefined} />{n}</Link>; })}</div></div>)}</nav></aside>
    <nav ref={strip} aria-label="Marketing sections" className="sticky top-14 z-30 flex gap-1 overflow-x-auto border-b border-line bg-canvas px-3 [scrollbar-width:none] lg:hidden">{GROUPS.flatMap(([, l]) => l.map(([p, n]) => { const on = here(path, p); return <Link key={p} href={`/marketing${p}`} aria-current={on ? 'page' : undefined} className={`relative flex h-11 shrink-0 items-center px-2 text-sm outline-offset-[-3px] ${on ? 'font-medium text-ink after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent' : 'text-muted hover:text-ink'}`}>{n}</Link>; }))}</nav></>;
}
/** Everything in Marketing sits beside the workspace navigation. The editor uses the whole window instead. */
export function WorkspaceFrame({ children }: { children: React.ReactNode }) { return usePathname().startsWith('/marketing/editor/') ? children : <div className="lg:flex"><WorkspaceNav /><div className="min-w-0 flex-1"><div className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-20 sm:px-8">{children}</div></div></div>; }
