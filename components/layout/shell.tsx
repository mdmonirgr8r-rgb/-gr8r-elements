'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { app, boot } from '@/lib/client/app';
import { SoundControl } from '../sound/sound-control';
import { I, Toasts } from '../ui';
import { ThemeSync } from '@/lib/client/theme';
import { GlobalSearch } from './global-search';
import { Logo, Sidebar } from './sidebar';
export function Shell({ children }: { children: ReactNode }) {
  useEffect(() => { boot(); }, []);
  const path = usePathname(), mail = path.startsWith('/marketing'), full = path === '/icons' || path.startsWith('/studio') || path.startsWith('/marketing/editor/');
  const storage = app.use((s) => s.storage);
  return <div className="flex min-h-dvh"><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:rounded-md focus:bg-accent-strong focus:px-3 focus:py-2 focus:text-white">Skip to content</a><Sidebar /><div className="flex min-w-0 flex-1 flex-col">{!storage && !path.startsWith('/icons') && <p role="alert" className="flex shrink-0 items-center gap-2 border-b border-g-error bg-g-error-soft px-4 py-2 text-xs text-g-error"><I n="alert-triangle" size={14} />This server has no database, so accounts are off and nothing is saved here. Emails you make stay in this browser.</p>}{!full && <TopBar mail={mail} />}<main id="main" tabIndex={-1} className={`outline-none ${full ? 'flex min-h-0 flex-1 flex-col' : mail ? 'w-full' : `mx-auto w-full ${path.startsWith('/components') ? 'max-w-[1720px]' : 'max-w-[1440px]'} px-4 pt-8 pb-20 sm:px-8`}`}>{children}</main></div><Toasts /><ThemeSync /><GlobalSearch /></div>;
}
export const MenuButton = () => <button className="btn btn-ghost btn-icon lg:hidden" aria-label="Open navigation" onClick={() => app.set({ drawer: true })}><I n="menu" size={18} /></button>;
/** Search looks for icons, and inside Marketing for emails and templates. */
function TopBar({ mail }: { mail: boolean }) {
  const router = useRouter(), [q, setQ] = useState(''), ref = useRef<HTMLInputElement>(null);
  useSlash(ref);
  useEffect(() => { if (mail) return; const k = (e: KeyboardEvent) => { if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); app.set({ search: true }); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [mail]);
  return <div className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-hairline bg-canvas/85 px-3 backdrop-blur-xl sm:px-8"><MenuButton /><Link href="/" className="lg:hidden" aria-label="Gr8r Elements home"><Logo /></Link>{mail ? <form role="search" className="relative w-full max-w-[420px]" onSubmit={(e) => { e.preventDefault(); router.push(`${'/marketing/emails'}?q=${encodeURIComponent(q)}`); }}><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input ref={ref} type="search" aria-label="Search emails and templates" placeholder="Search emails and templates" className="field h-8 pr-8 pl-8" value={q} onChange={(e) => setQ(e.target.value)} /><kbd className="pointer-events-none absolute top-1.5 right-2 hidden rounded border border-line px-1.5 text-2xs text-muted sm:block">/</kbd></form> : <button className="field flex !h-8 min-w-0 max-w-[420px] items-center gap-2 text-left text-muted" onClick={() => app.set({ search: true })}><I n="search" /><span className="min-w-0 flex-1 truncate">Search components, icons and pages</span><kbd aria-hidden className="hidden rounded border border-line px-1.5 text-2xs sm:block">Ctrl K</kbd></button>}<div className="ml-auto"><SoundControl /></div></div>;
}
export function useSlash(ref: React.RefObject<HTMLInputElement | null>) { useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); ref.current?.focus(); ref.current?.select(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [ref]); }
