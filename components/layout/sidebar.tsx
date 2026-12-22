'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { NAV } from '@/lib/nav';
import { app, local } from '@/lib/client/app';
import { I } from '../ui';
export const Logo = ({ size = 26 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill="#FE370B" /><path d="M9 7v11a7 7 0 0 0 7 7h7v-5.500h-6A2.500 2.500 0 0 1 14.500 17V7Z" fill="#fff" /><circle cx="21" cy="11" r="4" fill="#FFF0EC" /></svg>;
function Links({ wide }: { wide: boolean }) {
  const path = usePathname(), user = app.use((s) => s.user), saved = app.use((s) => s.favorites.length), on = (h: string) => (h === '/' ? path === '/' : path.startsWith(h) || (h === '/icons' && path.startsWith('/studio')));
  const item = (href: string, label: string, icon: string, color?: string, extra?: React.ReactNode) => <Link key={href} href={href} className={`nav ${wide ? '' : 'justify-center px-0'}`} aria-current={on(href) ? 'page' : undefined} title={wide ? undefined : label} aria-label={wide ? undefined : label} onClick={() => app.set({ drawer: false })}><I n={icon} size={18} style="duotone" color={on(href) ? '#FE370B' : color} />{wide && <span className="truncate">{label}</span>}{wide && extra}</Link>;
  return <><nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">{NAV.map(([group, items]) => <div key={group} className="mt-4 first:mt-1">{wide ? <p className="px-2 pb-1 text-xs text-muted">{group}</p> : <div className="mx-2 mb-2 border-t border-line first:hidden" />}<div className="grid gap-px">{items.map(([h, l, i, c]) => item(h, l, i, c))}</div></div>)}</nav>
    <div className="grid gap-px border-t border-line p-3">{item('/saved', 'Saved', 'heart', '#F2553D', saved > 0 && <span className="ml-auto text-xs text-muted tabular-nums">{saved}</span>)}{user ? item('/account', user.name, 'user', '#3D4663', <span className="ml-auto text-xs text-muted">{user.plan === 'pro' ? 'Pro' : 'Free'}</span>) : item('/signin', 'Sign in', 'login', '#3D4663')}
      {user?.plan !== 'pro' && <Link href="/pro" title="Get Pro" aria-label={wide ? undefined : 'Get Pro'} className="btn btn-dark mt-2 px-0" onClick={() => app.set({ drawer: false })}><I n="ai-sparkle" style="fill" size={15} />{wide && 'Get Pro'}</Link>}</div></>;
}
export function Sidebar() {
  const wide = local.use((s) => s.sidebar), drawer = app.use((s) => s.drawer), panel = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = panel.current!; if (drawer && !d.open) d.showModal(); if (!drawer && d.open) d.close(); }, [drawer]);
  useEffect(() => { const m = matchMedia('(min-width:1024px)'), f = () => m.matches && app.set({ drawer: false }); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return <><aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-canvas lg:flex ${wide ? 'w-[216px]' : 'w-[60px]'}`}><div className={`flex h-14 shrink-0 items-center ${wide ? 'justify-between pr-2 pl-4' : 'justify-center'}`}>{wide && <Link href="/" className="flex items-center gap-2.5 rounded-md" aria-label="Gr8r Elements home"><Logo /><span className="text-[15px] font-semibold tracking-[-0.01em]">Gr8r Elements</span></Link>}<button className="btn btn-ghost btn-icon text-muted" aria-label={wide ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={wide} style={{ background: 'none' }} onClick={() => local.set({ sidebar: !wide })}><I n="sidebar" /></button></div><Links wide={wide} /></aside>
    <dialog ref={panel} aria-label="Navigation" onClose={() => app.set({ drawer: false })} onClick={(e) => e.target === panel.current && app.set({ drawer: false })} className="m-0 h-dvh max-h-none w-[272px] bg-canvas p-0 text-ink"><div className={`flex h-full flex-col ${drawer ? 'drawer' : ''}`}><div className="flex h-14 shrink-0 items-center justify-between pr-2 pl-4"><span className="flex items-center gap-2.5"><Logo /><span className="text-[15px] font-semibold">Gr8r Elements</span></span><button className="btn btn-ghost btn-icon" aria-label="Close navigation" onClick={() => app.set({ drawer: false })}><I n="close" /></button></div>{drawer && <Links wide />}</div></dialog></>;
}
