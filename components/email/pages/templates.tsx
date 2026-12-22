'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, preview, TEMPLATE_META, type TemplateMeta } from '@/lib/email/templates/meta';
import { Chips, Empty, I, PageHead, Segmented } from '../../ui';
import { Sheet } from '../dialogs';
import { TemplateCard, useIsPro, useStart } from './shared';
export function Templates() {
  const [cat, setCat] = useState<string>('All'), [tier, setTier] = useState<'all' | 'free' | 'pro'>('all'), [q, setQ] = useState(''), [open, setOpen] = useState<TemplateMeta | null>(null), free = TEMPLATE_META.filter((t) => !t.pro).length;
  const list = useMemo(() => TEMPLATE_META.filter((t) => (cat === 'All' || t.category === cat) && (tier === 'all' || t.pro === (tier === 'pro')) && (!q || q.toLowerCase().split(/\s+/).every((w) => `${t.name} ${t.category} ${t.tags.join(' ')} ${t.note} ${t.led}`.toLowerCase().includes(w)))), [cat, tier, q]);
  return <><PageHead title="Email templates" note={`${TEMPLATE_META.length} original designs. ${free} are free, ${TEMPLATE_META.length - free} come with Pro.`}><label className="relative"><span className="sr-only">Search templates</span><span className="pointer-events-none absolute top-2.5 left-2.5 text-muted"><I n="search" size={15} /></span><input className="field w-[210px] !pl-8" placeholder="Search by name or color" value={q} onChange={(e) => setQ(e.target.value)} /></label><Segmented label="Plan" className="shrink-0" value={tier} options={[['all', 'All'], ['free', 'Free'], ['pro', 'Premium']]} onChange={setTier} /></PageHead>
    <Chips label="Category" value={cat} options={['All', ...CATEGORIES]} onChange={setCat} />
    {list.length ? <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{list.map((t) => <li key={t.id}><TemplateCard t={t} onOpen={() => setOpen(t)} /></li>)}</ul> : <div className="mt-6"><Empty icon="search" title="No template matches"><button className="font-medium text-accent-deep underline" onClick={() => { setQ(''); setCat('All'); setTier('all'); }}>Show all 50</button></Empty></div>}
    <TemplateSheet t={open} onClose={() => setOpen(null)} /></>;
}
export function TemplateSheet({ t, onClose }: { t: TemplateMeta | null; onClose: () => void }) {
  const pro = useIsPro(), { busy, start } = useStart(), [view, setView] = useState<'both' | 'd' | 'm'>('both'), locked = !!t?.pro && !pro;
  return <Sheet open={!!t} onClose={onClose} title={t?.name ?? ''} actions={t && <><Segmented label="Show" className="hidden sm:flex" value={view} options={[['both', 'Both'], ['d', 'Desktop'], ['m', 'Mobile']]} onChange={setView} />{locked ? <Link href="/pro" className="btn btn-dark btn-sm"><I n="lock" size={14} />Unlock with Pro</Link> : <button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => start({ template: t.id })}>{busy ? 'Opening' : 'Use template'}</button>}</>}>{t && <div className="min-h-0 flex-1 overflow-y-auto" style={{ background: t.bg }}><div className="mx-auto flex max-w-[1160px] flex-col items-center justify-center gap-8 p-4 sm:flex-row sm:items-start sm:p-8">{view !== 'm' && <img src={preview(t.id)} alt={`${t.name} on a desktop screen. ${t.note}`} className="w-full max-w-[700px] min-w-0 flex-1 rounded-lg shadow-[0_0_0_1px_rgba(0,0,0,.08)]" />}{view !== 'd' && <div className={`shrink-0 rounded-[30px] bg-ink p-2 ${view === 'both' ? 'hidden w-[270px] sm:block' : 'w-[320px]'}`}><div className={`overflow-y-auto rounded-[23px] ${view === 'both' ? 'max-h-[74dvh] sm:sticky sm:top-0' : ''}`} tabIndex={0} role="group" aria-label="Phone preview, scrolls"><img src={preview(t.id, true)} alt={`${t.name} on a phone`} className="block w-full" /></div></div>}</div></div>}</Sheet>;
}
