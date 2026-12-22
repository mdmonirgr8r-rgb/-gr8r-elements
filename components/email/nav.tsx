'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
const TABS = [['', 'Overview'], ['/templates', 'Templates'], ['/designs', 'My Designs'], ['/editor', 'Email Editor'], ['/ai', 'AI Studio'], ['/brand', 'Brand Kit'], ['/integrations', 'Integrations'], ['/campaigns', 'Campaigns'], ['/blocks', 'Saved Blocks'], ['/graphics', 'Social graphics']] as const;
/** Navigation inside Marketing. The editor uses the whole window, so it hides there. */
export function StudioNav() {
  const path = usePathname().replace('/marketing', ''), ref = useRef<HTMLElement>(null); useEffect(() => { const n = ref.current, a = n?.querySelector<HTMLElement>('[aria-current]'); if (n && a) n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; }, [path]);
  if (path.startsWith('/editor/')) return null;
  return <nav ref={ref} aria-label="Marketing" className="relative -mt-2 mb-7 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">{TABS.map(([p, l]) => { const on = p ? path.startsWith(p) : path === ''; return <Link key={p} href={`/marketing${p}`} aria-current={on ? 'page' : undefined} className={`relative flex h-10 shrink-0 items-center px-2.5 text-sm outline-offset-[-3px] transition-colors ${on ? 'font-medium text-ink after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:rounded-full after:bg-accent' : 'text-muted hover:text-ink'} ${p === '/graphics' ? 'ml-auto' : ''}`}>{l}</Link>; })}</nav>;
}
