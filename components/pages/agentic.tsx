'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AGENTIC, AGENTIC_GROUPS, SCREENS } from '@/lib/content/agentic';
import { copyText } from '@/lib/export';
import { track } from '@/lib/client/app';
import { useDemo } from '@/site/load-demo';
import { Live } from '@/site/stage';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Chips, Empty, I, Segmented } from '../ui';
/** The React components for AI agents. They are cards like all other components on this page, and each one opens to its settings and documentation. */
export function AgenticLibrary() {
  const [group, setGroup] = useState(AGENTIC_GROUPS[0]), [q, setQ] = useState(''), words = q.toLowerCase().split(/\s+/).filter(Boolean), found = (...s: string[]) => words.every((w) => s.join(' ').toLowerCase().includes(w));
  const all = !!words.length || group === 'All', list = AGENTIC.filter((c) => (all || c.group === group) && found(c.name, c.note, c.group)), screens = all || group === 'Whole screens' ? SCREENS.filter((s) => found(s.name, s.description, 'whole screens')) : [];
  return <section aria-labelledby="agentic-library" className="mb-14"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0"><h2 id="agentic-library" className="text-lg font-semibold tracking-tight">Agentic Component Library</h2><p className="hint mt-0.5 !text-sm">{AGENTIC.length} React components for AI agents: runs, workflows, chat, tools, approvals and charts.</p></div><label className="relative w-full sm:w-[260px]"><span className="sr-only">Search the Agentic Component Library</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input type="search" className="field h-8 pl-8" placeholder="Search agentic components" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
    <div className="mb-5"><Chips label="Agentic component group" value={words.length ? 'All' : group} options={AGENTIC_GROUPS} onChange={(g) => { setQ(''); setGroup(g); }} /></div><p role="status" className="sr-only">{list.length + screens.length} found</p>
    {!list.length && !screens.length && <Empty icon="search" title={`Nothing matches “${q}”`}>Try a simpler word, for example “approval” or “chart”.</Empty>}
    <div className="grid gap-5 lg:grid-cols-2">{list.map((c) => <Item key={c.id} c={c} />)}</div>
    {screens.length > 0 && <ul className={`grid gap-5 sm:grid-cols-2 ${list.length ? 'mt-5' : ''}`}>{screens.map((s) => <li key={s.id}><Link href={`/components/screens/${s.id}`} className="block h-full rounded-lg border border-line p-4 hover:border-line-strong hover:bg-raised"><h3 className="text-sm font-semibold">{s.name}</h3><p className="hint mt-1">{s.description}</p></Link></li>)}</ul>}</section>;
}
type C = (typeof AGENTIC)[number];
function Item({ c }: { c: C }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [tab, setTab] = useState<'preview' | 'react'>('preview'), [code, setCode] = useState(''), [err, setErr] = useState('');
  /* A preview is made when its card comes near the screen, so a long list stays quick. */
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); }, { rootMargin: '400px' }); o.observe(e); return () => o.disconnect(); }, [near]);
  const load = async () => { if (code) return code; const r = await fetch('/api/components/code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.slug }) }).catch(() => null), j = r?.ok ? await r.json() as { code: string } : null; if (!j) { setErr('The code did not load. Check the connection and try again.'); return ''; } setErr(''); setCode(j.code); return j.code; };
  return <article id={c.id} className="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-lg border border-line"><header className="flex items-start gap-2 p-3 pb-2"><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold"><Link href={`/components/${c.slug}`} className="hover:underline">{c.name}</Link></h3><p className="hint">{c.note}</p></div><FavoriteButton item={{ kind: 'component', id: c.id }} name={c.name} className="hover:!bg-subtle" /><CollectMenu items={[{ kind: 'component', id: c.id }]} triggerClass="btn btn-ghost btn-icon !h-7 !w-7" trigger={<I n="folder-plus" size={15} />} /></header>
    <div className="flex items-center gap-2 px-3 pb-3"><Segmented label={`${c.name} view`} value={tab} options={[['preview', 'Preview'], ['react', 'React']]} onChange={(t) => { setTab(t); if (t === 'react') void load(); }} /><Link href={`/components/${c.slug}`} className="btn btn-ghost btn-sm ml-auto" aria-label={`Open ${c.name}`}>Open</Link><button className="btn btn-line btn-sm" onClick={async () => { const t = await load(); if (t && await copyText(t, `${c.name} copied`)) track('copy', [{ kind: 'component', id: c.id }], 'react'); }}><I n="copy" />Copy</button></div>
    {err && <p role="alert" className="px-3 pb-3 text-xs text-bad">{err}</p>}
    <div ref={box} className="relative h-[320px] border-t border-line">{tab === 'preview' ? <div tabIndex={0} role="group" aria-label={`${c.name} preview`} className="grid h-full grid-cols-[minmax(0,1fr)] overflow-auto bg-g-bg p-5 font-g-sans text-[16px] text-g-ink">{near && <Preview c={c} />}</div> : <pre tabIndex={0} className="h-full overflow-auto bg-raised p-3 font-mono text-xs leading-5">{code || 'Loading'}</pre>}</div></article>;
}
function Preview({ c }: { c: C }) { const d = useDemo(c.slug, c.category); return d && <div className="m-auto flex w-full min-w-0 justify-center"><div className="min-w-0" style={d.width ? { width: d.width, maxWidth: '100%' } : { maxWidth: '100%' }}><Live demo={d} /></div></div>; }
