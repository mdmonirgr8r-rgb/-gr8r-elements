'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { app } from '@/lib/client/app';
import { AGENTIC, BLOCKS, CATEGORIES, SCREENS, type Category } from '@/lib/content/agentic';
import { SNIPPETS } from '@/lib/content/components';
import { I } from '../ui';
const link = 'block truncate rounded-md py-1 pr-2 text-[13px] text-muted hover:bg-subtle hover:text-ink aria-[current]:font-medium aria-[current]:text-ink pointer-coarse:py-2.5';
/** The library as a tree. The group of the open component is open. */
export function ComponentNav() {
  const path = usePathname(), here = AGENTIC.find((c) => path === `/components/${c.slug}`), [open, setOpen] = useState<Category | ''>(here?.category ?? ''), box = useRef<HTMLDivElement>(null), close = () => app.set({ drawer: false });
  useEffect(() => { if (here) setOpen(here.category); }, [here]);
  useEffect(() => { const a = box.current?.querySelector<HTMLElement>('[aria-current="page"]'), n = a?.closest('nav'); if (a && n && (a.offsetTop < n.scrollTop || a.offsetTop > n.scrollTop + n.clientHeight - 60)) n.scrollTop = a.offsetTop - 160; }, [path, open]);
  return <div ref={box} className="group/tree mt-0.5 mb-2 ml-[17px] border-l border-hairline pl-2.5">{([['/components/blocks', 'Blocks', BLOCKS.length], ['/components/screens', 'Screens', SCREENS.length], ['/components/html', 'HTML and CSS', SNIPPETS.length]] as const).map(([h, l, n]) => <Link key={h} href={h} onClick={close} aria-current={path === h ? 'page' : undefined} className={`${link} flex pl-2`}>{l}<span className="ml-auto text-2xs tabular-nums opacity-0 transition-opacity group-hover/tree:opacity-100 group-focus-within/tree:opacity-100">{n}</span></Link>)}
    {(Object.entries(CATEGORIES) as [Category, string][]).map(([k, l]) => { const items = AGENTIC.filter((c) => c.category === k); return items.length > 0 && <div key={k}><button aria-expanded={open === k} onClick={() => setOpen(open === k ? '' : k)} className={`${link} flex w-full items-center pl-2 text-left`}><span className="truncate">{l}</span><span className="ml-auto pl-2 text-2xs tabular-nums opacity-0 transition-opacity group-hover/tree:opacity-100 group-focus-within/tree:opacity-100">{items.length}</span><I n={open === k ? 'chevron-down' : 'chevron-right'} size={12} /></button>{open === k && <ul className="mb-1.5 ml-2 border-l border-hairline">{items.map((c) => <li key={c.id}><Link href={`/components/${c.slug}`} prefetch={false} onClick={close} aria-current={here?.id === c.id ? 'page' : undefined} className={`${link} rounded-l-none pl-3 aria-[current]:shadow-[inset_2px_0_0_var(--color-accent)]`}>{c.name}</Link></li>)}</ul>}</div>; })}</div>;
}
