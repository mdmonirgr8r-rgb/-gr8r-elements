'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { app } from '@/lib/client/app';
import { data, load } from '@/lib/client/email-data';
import { TEMPLATE_META } from '@/lib/email/templates/meta';
import { I, PageHead } from '../../ui';
import { Recent, useRecent } from './editor-start';
import { TemplateCard, useStart } from './shared';
import { TemplateSheet } from './templates';
const PICKS = ['studio-newsletter', 'product-announcement', 'magazine', 'limited-offer', 'event-registration'];
export function Overview() {
  const user = app.use((s) => s.user), recent = useRecent(5), brands = data.use((s) => s.brands), con = data.use((s) => s.connections), camp = data.use((s) => s.campaigns), { busy, start } = useStart(), [open, setOpen] = useState<(typeof TEMPLATE_META)[number] | null>(null);
  useEffect(() => { if (user) { load('brands'); load('connections'); load('campaigns'); } }, [user]);
  const kit = brands?.find((b) => b.active), n = (k: string) => con?.filter((c) => c.kind === k) ?? [], send = n('send'), ai = n('ai'), sent = camp?.filter((c) => c.status === 'sent' || c.status === 'scheduled').length ?? 0;
  const rows = [['/marketing/brand', 'palette', 'Brand kit', kit ? `${kit.name} is active` : 'Not set up. Add your colors, fonts and logo.'], ['/marketing/ai', 'ai-sparkle', 'AI', ai.length ? ai.map((c) => c.name).join(', ') : 'No provider connected. Use your own OpenAI, Anthropic or Gemini key.'], ['/marketing/integrations', 'plug', 'Sending platforms', send.length ? send.map((c) => c.name).join(', ') : 'None connected. Email goes out through your own platform.'], ['/marketing/campaigns', 'send', 'Campaigns', sent ? `${sent} sent or scheduled` : 'None yet']] as const;
  return <><PageHead title="Email Studio" note="Design an email, check it, and send it through the platform you already use."><button className="btn btn-line" disabled={!!busy} onClick={() => start({})}>Blank email</button><Link className="btn btn-dark" href="/marketing/templates">Choose a template</Link></PageHead>
    {recent.length > 0 && <section className="mb-10"><div className="mb-3 flex items-baseline justify-between"><h2 className="text-base font-semibold">Recent designs</h2><Link href="/marketing/designs" className="text-sm font-medium text-accent-deep hover:underline">All designs</Link></div><Recent list={recent} /></section>}
    <section className="mb-10"><div className="mb-3 flex items-baseline justify-between"><h2 className="text-base font-semibold">{recent.length ? 'Templates' : 'Start with a template'}</h2><Link href="/marketing/templates" className="text-sm font-medium text-accent-deep hover:underline">All 50</Link></div><ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{PICKS.map((p) => TEMPLATE_META.find((t) => t.id === p)!).map((t) => <li key={t.id}><TemplateCard t={t} onOpen={() => setOpen(t)} /></li>)}</ul></section>
    <section><h2 className="mb-2 text-base font-semibold">Your setup</h2><ul className="divide-y divide-line border-y border-line">{rows.map(([h, ic, t, d]) => <li key={h}><Link href={h} className="group flex items-center gap-3 py-3.5"><I n={ic} size={18} /><span className="w-[150px] shrink-0 text-sm font-medium">{t}</span><span className="min-w-0 flex-1 truncate text-sm text-muted">{user ? d : t === 'Campaigns' ? 'Sign in to send' : 'Sign in to set this up'}</span><span className="text-muted transition-transform group-hover:translate-x-0.5"><I n="chevron-right" size={14} /></span></Link></li>)}</ul></section><TemplateSheet t={open} onClose={() => setOpen(null)} /></>;
}
