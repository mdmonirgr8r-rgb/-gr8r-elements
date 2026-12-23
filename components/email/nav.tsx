'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
const GROUPS = [['Create', [['', 'Overview'], ['/templates', 'Templates'], ['/designs', 'My emails'], ['/editor', 'Editor']]], ['Customize', [['/assets', 'Assets'], ['/brand', 'Brand kit'], ['/blocks', 'Saved blocks']]], ['Automate', [['/ai', 'AI Studio'], ['/integrations', 'Integrations'], ['/campaigns', 'Campaigns']]], ['Other tools', [['/graphics', 'Social graphics']]]] as const;
/** Navigation inside Marketing, grouped by what a person wants to do. The editor uses the whole window, so it hides there. */
export function StudioNav() {
  const path = usePathname().replace('/marketing', ''), ref = useRef<HTMLElement>(null); useEffect(() => { const n = ref.current, a = n?.querySelector<HTMLElement>('[aria-current]'); if (n && a) n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; }, [path]);
  if (path.startsWith('/editor/')) return null;
  return <nav ref={ref} aria-label="Marketing" className="relative -mt-2 mb-7 flex gap-6 overflow-x-auto border-b border-line [scrollbar-width:none]">{GROUPS.map(([g, l]) => <div key={g} role="group" aria-label={g} className="shrink-0 last:ml-auto"><p aria-hidden className="px-2 pt-1 text-2xs text-muted">{g}</p><div className="flex">{l.map(([p, n]) => { const on = p ? path.startsWith(p) : path === ''; return <Link key={p} href={`/marketing${p}`} aria-current={on ? 'page' : undefined} className={`relative flex h-9 items-center px-2 text-sm outline-offset-[-3px] transition-colors ${on ? 'font-medium text-ink after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent' : 'text-muted hover:text-ink'}`}>{n}</Link>; })}</div></div>)}</nav>;
}
