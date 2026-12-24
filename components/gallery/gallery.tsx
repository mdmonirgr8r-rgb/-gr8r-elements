'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGENTIC, BLOCKS, CATEGORIES, find, SCREENS, type Category, type LibraryItem } from '@/lib/content/agentic';
import { SNIPPETS } from '@/lib/content/components';
import { copyText } from '@/lib/export';
import { track } from '@/lib/client/app';
import { view } from '@/lib/client/theme';
import { useDemo } from '@/site/load-demo';
import { Framed, Live } from '@/site/stage';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Empty, I, Segmented } from '../ui';
import { LookSwitch } from './detail';

const PAGE = 18, KINDS = [['', 'Any kind'], ['interactive', 'Interactive'], ['animated', 'Animated'], ['static', 'Shows information']] as const, SCREEN = [['', 'Any screen'], ['desktop', 'Desktop'], ['tablet', 'Tablet'], ['phone', 'Phone']] as const;
export function Kinds({ at }: { at: 'components' | 'blocks' | 'screens' | 'html' }) { return <nav aria-label="Library" className="flex flex-wrap gap-x-5 gap-y-1 text-sm">{([['components', '/components', 'Components', AGENTIC.length], ['blocks', '/components/blocks', 'Blocks', BLOCKS.length], ['screens', '/components/screens', 'Screens', SCREENS.length], ['html', '/components/html', 'HTML and CSS', SNIPPETS.length]] as const).map(([k, h, l, n]) => <Link key={k} href={h} aria-current={k === at ? 'page' : undefined} className="py-1 text-muted hover:text-ink aria-[current]:font-medium aria-[current]:text-ink">{l} <span className="text-xs text-muted tabular-nums">{n}</span></Link>)}</nav>; }
/** What the gallery opens with. */
const FIRST = ['ai-answer', 'approval-card', 'agent-plan', 'token-flow', 'agent-inbox', 'memory-graph', 'autonomy-dial', 'agent-fleet', 'thinking-state', 'computer-use', 'judge-bracket', 'agent-monitor'], place = (i: LibraryItem) => { const n = FIRST.indexOf(i.slug); return n < 0 ? 99 : n; };
/** The filters stand in the address, so a filtered list can be shared and the back button works. */
export function Gallery() {
  const p = useSearchParams(), [q, setQ] = useState(p.get('q') ?? ''), [cat, setCat] = useState<Category | ''>(() => { const g = p.get('group'); return (Object.entries(CATEGORIES).find(([k, l]) => k === g || l === g)?.[0] ?? '') as Category | ''; }), [kind, setKind] = useState(p.get('kind') ?? ''), [screen, setScreen] = useState(p.get('screen') ?? ''), [fresh, setFresh] = useState(p.get('new') === '1'), [n, setN] = useState(PAGE), columns = view.use((s) => s.columns), end = useRef<HTMLDivElement>(null);
  const group = p.get('group'); useEffect(() => { setCat((Object.entries(CATEGORIES).find(([k, l]) => k === group || l === group)?.[0] ?? '') as Category | ''); }, [group]);
  const base = useMemo(() => find(q).filter((i) => (!kind || i.interaction === kind) && (!fresh || i.fresh) && (!screen || i.screen === 'all' || i.screen === (screen === 'tablet' ? 'all' : screen))), [q, kind, fresh, screen]), list = useMemo(() => base.filter((i) => !cat || i.category === cat || i.also.includes(cat)).sort((a, b) => (cat ? Number(b.category === cat) - Number(a.category === cat) : q ? 0 : place(a) - place(b))), [base, cat, q]), any = !!(q || cat || kind || screen || fresh);
  useEffect(() => { setN(PAGE); const u = new URLSearchParams(Object.entries({ q, group: cat, kind, screen, new: fresh ? '1' : '' }).filter(([, v]) => v)); const next = `${location.pathname}${u.size ? `?${u}` : ''}`; if (next !== location.pathname + location.search) history.replaceState(null, '', next); }, [q, cat, kind, screen, fresh]);
  useEffect(() => { const e = end.current; if (!e || n >= list.length) return; const o = new IntersectionObserver(([x]) => x.isIntersecting && setN((v) => v + PAGE), { rootMargin: '900px' }); o.observe(e); return () => o.disconnect(); }, [n, list.length]);
  const clear = () => { setQ(''); setCat(''); setKind(''); setScreen(''); setFresh(false); };
  return (
    <>
      <div className="sticky top-14 z-30 -mx-4 mb-5 border-b border-line bg-canvas px-4 pt-1 pb-3 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2"><label className="relative min-w-0 flex-1 basis-52"><span className="sr-only">Search components</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input type="search" className="field !h-8 pl-8" placeholder="Search by name, use or other name" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button className={`btn btn-sm ${fresh ? 'btn-line !border-accent text-accent-deep' : 'btn-line'}`} aria-pressed={fresh} onClick={() => setFresh(!fresh)}>New <span className="text-xs tabular-nums">{AGENTIC.filter((i) => i.fresh).length}</span></button>
          <select aria-label="Category" className="field !h-8 !w-auto text-xs lg:hidden" value={cat} onChange={(e) => setCat(e.target.value as Category)}><option value="">All categories</option>{Object.entries(CATEGORIES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <select aria-label="Kind" className="field !h-8 !w-auto text-xs" value={kind} onChange={(e) => setKind(e.target.value)}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><select aria-label="Made for" className="field !h-8 !w-auto text-xs" value={screen} onChange={(e) => setScreen(e.target.value)}>{SCREEN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <LookSwitch /><span className="max-lg:hidden"><Segmented label="Columns" value={columns} options={[[3, '3'], [2, '2'], [1, '1']]} onChange={(c) => view.set({ columns: c as 1 | 2 | 3 })} /></span></div>
        <div role="group" aria-label="Category" className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 max-lg:hidden">{([['', 'All'], ...Object.entries(CATEGORIES)] as [Category | '', string][]).map(([k, l]) => { const c = k ? base.filter((i) => i.category === k || i.also.includes(k)).length : base.length; return <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)} className={`border-b-2 py-0.5 text-sm ${cat === k ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'}`}>{l} <span className="text-2xs text-muted tabular-nums">{c}</span></button>; })}</div>
      </div>
      <div className="mb-4 flex min-h-6 items-center gap-3 text-sm text-muted"><p role="status">{list.length} {list.length === 1 ? 'component' : 'components'}</p>{any && <button className="font-medium text-accent-deep hover:underline" onClick={clear}>Clear all filters</button>}</div>
      {!list.length ? <Empty icon="search" title={q ? `Nothing matches “${q}”` : 'Nothing matches these filters'}>Try a simpler word, for example “approval” or “chart”.<div className="mt-4"><button className="btn btn-line btn-sm" onClick={clear}>Clear all filters</button></div></Empty> : <ul className={`grid gap-4 ${columns === 3 ? 'md:grid-cols-2 min-[74rem]:grid-cols-3' : columns === 2 ? 'md:grid-cols-2' : ''}`}>{list.slice(0, n).map((c) => <li key={c.id} className="min-w-0"><Card c={c} tall={columns === 1} /></li>)}</ul>}
      <div ref={end} />{n < list.length && <p className="hint py-8 text-center">Loading more</p>}
    </>
  );
}
function Card({ c, tall }: { c: LibraryItem; tall: boolean }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [busy, setBusy] = useState(false), look = view.use((s) => s.look), href = `/components/${c.slug}`;
  /* A preview is made when its card comes near the screen, so a long list stays quick. */
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); }, { rootMargin: '500px' }); o.observe(e); return () => o.disconnect(); }, [near]);
  const copy = async () => { setBusy(true); const r = await fetch(`/r/${c.slug}.json`).catch(() => null), j = r?.ok ? await r.json() as { files: { content: string }[] } : null; setBusy(false); if (await copyText(j?.files[0].content ?? `${location.origin}${href}`, j ? `${c.source}.tsx copied` : 'The source did not load. The link was copied')) track('copy', [{ kind: 'component', id: c.id }], 'react'); };
  return (
    <article id={c.id} aria-label={c.name} className="group/card flex h-full flex-col overflow-hidden rounded-lg border border-line bg-canvas transition-[border-color] duration-150 hover:border-line-strong">
      <div ref={box} data-g-style={look} className={`relative ${tall ? 'h-[440px]' : 'h-[300px]'} ${look === 'classic' ? 'bg-raised' : 'bg-canvas'}`}>
        <div tabIndex={0} role="group" aria-label={`${c.name}, live preview`} className="h-full overflow-auto overscroll-contain font-g-sans text-[16px] text-g-ink [mask-image:linear-gradient(#000_calc(100%-36px),transparent)] [scrollbar-width:none]"><div className="grid min-h-full grid-cols-[minmax(0,1fr)] p-5">{near && <Preview c={c} />}</div></div>
        <div className="pointer-events-none absolute inset-x-2 top-2 flex justify-between opacity-0 transition-opacity duration-150 group-focus-within/card:opacity-100 group-hover/card:opacity-100 max-lg:opacity-100 pointer-coarse:opacity-100"><span className="pointer-events-auto flex rounded-md border border-line bg-canvas"><FavoriteButton item={{ kind: 'component', id: c.id }} name={c.name} className="hover:!bg-subtle" /><CollectMenu items={[{ kind: 'component', id: c.id }]} triggerClass="btn btn-ghost btn-icon !h-7 !w-7 text-muted" trigger={<I n="folder-plus" size={15} />} /></span></div>
      </div>
      <div className="flex flex-1 items-start gap-2 border-t border-line p-3.5"><div className="min-w-0 flex-1"><h2 className="text-sm font-semibold"><Link href={href} className="hover:underline">{c.name}</Link></h2><p className="hint mt-0.5 line-clamp-2">{c.note}</p><p className="mt-1.5 flex flex-wrap gap-x-2 text-2xs text-muted"><span>{c.group}</span><span>2 styles</span>{c.fresh && <span className="text-accent-deep">New</span>}</p></div><button className="btn btn-ghost btn-icon shrink-0 text-muted" aria-label={`Copy the source of ${c.name}`} title="Copy source" disabled={busy} onClick={copy}><I n="copy" size={15} /></button><Link href={href} className="btn btn-ghost btn-icon shrink-0 text-muted" aria-label={`Open ${c.name}`} title="Open"><I n="arrow-right" size={15} /></Link></div>
    </article>
  );
}
function Preview({ c }: { c: LibraryItem }) {
  const { demo, failed, retry } = useDemo(c.slug, c.module);
  if (failed) return <div className="m-auto text-center"><p className="hint">This preview did not load.</p><button className="btn btn-line btn-sm mt-2" onClick={retry}>Try again</button></div>;
  return demo && <div className="m-auto flex w-full min-w-0 justify-center"><div className="min-w-0" style={{ ...(demo.width ? { width: demo.width } : {}), maxWidth: '100%', zoom: (demo.width ?? 0) >= 560 ? 0.86 : undefined }}><Framed demo={demo}><Live demo={demo} /></Framed></div></div>;
}
