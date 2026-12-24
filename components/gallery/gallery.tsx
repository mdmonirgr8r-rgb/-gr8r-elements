'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGENTIC, BLOCKS, CATEGORIES, find, SCREENS, type Category, type LibraryItem } from '@/lib/content/agentic';
import { SNIPPETS } from '@/lib/content/components';
import { copyText } from '@/lib/export';
import { track } from '@/lib/client/app';
import { view } from '@/lib/client/theme';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { Empty, I, Popover, Segmented, Switch } from '../ui';
import { ground, FitPreview } from './preview';
import { LookSwitch } from './tools';

const PAGE = 18, KINDS = [['', 'All'], ['interactive', 'Interactive'], ['animated', 'Animated'], ['static', 'Shows information']] as const, SCREEN = [['', 'All'], ['desktop', 'Desktop'], ['tablet', 'Tablet'], ['phone', 'Phone']] as const;
export function Kinds({ at }: { at: 'components' | 'blocks' | 'screens' | 'html' }) { return <nav aria-label="Library" className="-mx-1 flex gap-1 overflow-x-auto border-b border-hairline [scrollbar-width:none]">{([['components', '/components', 'Components', AGENTIC.length], ['blocks', '/components/blocks', 'Blocks', BLOCKS.length], ['screens', '/components/screens', 'Screens', SCREENS.length], ['html', '/components/html', 'HTML and CSS', SNIPPETS.length]] as const).map(([k, h, l, n]) => <Link key={k} href={h} aria-current={k === at ? 'page' : undefined} className="shrink-0 border-b-[1.5px] border-transparent px-2.5 pt-1 pb-2.5 text-sm text-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-[current]:border-ink aria-[current]:font-medium aria-[current]:text-ink">{l}<span className="ml-1.5 text-xs font-normal text-muted tabular-nums">{n}</span></Link>)}</nav>; }
/** What the gallery opens with. */
const FIRST = ['cache-flow', 'rhythm-map', 'agent-org-chart', 'agent-composer', 'voice-session', 'thinking-orb', 'image-processing', 'signature-pad', 'token-flow', 'ai-answer', 'agent-graph', 'approval-card', 'thinking-state', 'agent-activity', 'agent-board', 'memory-graph', 'tool-call-card', 'workflow-run-timeline', 'agent-fleet', 'autonomy-dial', 'agent-inbox', 'agent-plan', 'judge-bracket', 'computer-use', 'agent-monitor'], place = (i: LibraryItem) => { const n = FIRST.indexOf(i.slug); return n < 0 ? 99 : n; };
const GRID = { 3: 'md:grid-cols-2 min-[76rem]:grid-cols-3', 2: 'md:grid-cols-2', 1: '' } as const, HIGH = { 3: 'h-[340px]', 2: 'h-[400px]', 1: 'h-[520px] max-md:h-[380px]' } as const;
const group = (v: string | null) => (Object.entries(CATEGORIES).find(([k, l]) => k === v || l === v)?.[0] ?? '') as Category | '';
/** The filters stand in the address, so a filtered list can be shared and the back button works. */
export function Gallery() {
  const p = useSearchParams(), [q, setQ] = useState(p.get('q') ?? ''), [cat, setCat] = useState<Category | ''>(() => group(p.get('group'))), [kind, setKind] = useState(p.get('kind') ?? ''), [screen, setScreen] = useState(p.get('screen') ?? ''), [fresh, setFresh] = useState(p.get('new') === '1'), [n, setN] = useState(PAGE), columns = view.use((s) => s.columns), ground2 = view.use((s) => s.ground), end = useRef<HTMLDivElement>(null), tabs = useRef<HTMLDivElement>(null);
  const asked = p.get('group'); useEffect(() => { setCat(group(asked)); }, [asked]);
  const base = useMemo(() => find(q).filter((i) => (!kind || i.interaction === kind) && (!fresh || i.fresh) && (!screen || i.screen === 'all' || i.screen === screen)), [q, kind, fresh, screen]), list = useMemo(() => base.filter((i) => !cat || i.category === cat || i.also.includes(cat)).sort((a, b) => (cat ? Number(b.category === cat) - Number(a.category === cat) || place(a) - place(b) : q ? 0 : place(a) - place(b))), [base, cat, q]), extra = Number(!!kind) + Number(!!screen) + Number(fresh), any = !!(q || cat || extra);
  useEffect(() => { setN(PAGE); const u = new URLSearchParams(Object.entries({ q, group: cat, kind, screen, new: fresh ? '1' : '' }).filter(([, v]) => v)); const next = `${location.pathname}${u.size ? `?${u}` : ''}`; if (next !== location.pathname + location.search) history.replaceState(null, '', next); }, [q, cat, kind, screen, fresh]);
  useEffect(() => { const e = end.current; if (!e || n >= list.length) return; const o = new IntersectionObserver(([x]) => x.isIntersecting && setN((v) => v + PAGE), { rootMargin: '900px' }); o.observe(e); return () => o.disconnect(); }, [n, list.length]);
  useEffect(() => { const t = tabs.current, a = t?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (t && a) t.scrollTo({ left: a.offsetLeft - 80 }); }, [cat]);
  const clear = () => { setQ(''); setCat(''); setKind(''); setScreen(''); setFresh(false); };
  return (
    <>
      <div className="sticky top-14 z-30 -mx-4 mb-6 bg-canvas/92 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 basis-56 sm:max-w-[340px]"><span className="sr-only">Search components</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input type="search" className="field !h-8 border-transparent !bg-subtle pl-8" placeholder="Search components" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Popover label="Filters" align="left" width={272} trigger={<><I n="sliders" size={15} />Filters{extra > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] text-canvas tabular-nums">{extra}</span>}</>}>
            <div className="grid gap-3.5 text-sm"><Pick label="Kind" list={KINDS} value={kind} set={setKind} /><Pick label="Made for" list={SCREEN} value={screen} set={setScreen} /><Switch label={`Only new, ${AGENTIC.filter((i) => i.fresh).length}`} checked={fresh} onChange={setFresh} /><Switch label="Woven ground" checked={ground2} onChange={(v) => view.set({ ground: v })} /></div></Popover>
          <div className="ml-auto flex items-center gap-2"><LookSwitch /><span className="max-[76rem]:hidden"><Segmented label="Columns" value={columns} options={[[3, <Cols key="3" n={3} />, 'Three columns'], [2, <Cols key="2" n={2} />, 'Two columns'], [1, <Cols key="1" n={1} />, 'One column']]} onChange={(c) => view.set({ columns: c as 1 | 2 | 3 })} className="[&>button]:px-2" /></span></div>
        </div>
        <div ref={tabs} role="group" aria-label="Category" className="relative mt-3 flex gap-1 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)] pr-12 [scrollbar-width:none]">{([['', 'All'], ...Object.entries(CATEGORIES)] as [Category | '', string][]).map(([k, l]) => { const c = k ? base.filter((i) => i.category === k || i.also.includes(k)).length : base.length; return <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)} className={`h-7 shrink-0 rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2 pointer-coarse:h-10 ${cat === k ? 'bg-ink font-medium text-canvas' : 'text-muted hover:bg-subtle hover:text-ink'}`}>{l}<span className="ml-1.5 text-2xs tabular-nums">{c}</span></button>; })}</div>
      </div>
      <p role="status" className={any ? 'mb-4 text-sm text-muted' : 'sr-only'}>{list.length} {list.length === 1 ? 'component' : 'components'}{any && <button className="ml-3 font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink" onClick={clear}>Clear all filters</button>}</p>
      {!list.length ? <Empty icon="search" title={q ? `Nothing matches “${q}”` : 'Nothing matches these filters'}>Try a simpler word, for example “approval” or “chart”.<div className="mt-4"><button className="btn btn-line btn-sm" onClick={clear}>Clear all filters</button></div></Empty> : <ul className={`grid gap-x-5 gap-y-7 ${GRID[columns]}`}>{list.slice(0, n).map((c) => <li key={c.id} className="min-w-0"><Card c={c} columns={columns} /></li>)}</ul>}
      <div ref={end} />{n < list.length && <p className="hint py-8 text-center">Loading more</p>}
    </>
  );
}
const Pick = ({ label, list, value, set }: { label: string; list: readonly (readonly [string, string])[]; value: string; set: (v: string) => void }) => <div role="group" aria-label={label}><p className="label">{label}</p><div className="flex flex-wrap gap-1">{list.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => set(v)} className={`h-7 rounded-md px-2.5 text-xs ${v === value ? 'bg-ink font-medium text-canvas' : 'bg-soft text-muted hover:text-ink'}`}>{l}</button>)}</div></div>;
const Cols = ({ n }: { n: number }) => <span aria-hidden className="flex h-3 w-4 gap-[2px]">{Array.from({ length: n }, (_, i) => <span key={i} className="flex-1 rounded-[1.5px] border-[1.4px] border-current" />)}</span>;
const MOVES = { static: ['eye', 'Shows information'], interactive: ['cursor', 'Interactive'], animated: ['play', 'Animated'] } as const;
/** One target: the link covers the whole card. Save, collect and copy stand above it. */
function Card({ c, columns }: { c: LibraryItem; columns: 1 | 2 | 3 }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [busy, setBusy] = useState(false), [over, setOver] = useState(false), look = view.use((s) => s.look), href = `/components/${c.slug}`, [icon, moves] = MOVES[c.interaction];
  /* A preview is made when its card comes near the screen, so a long list stays quick. */
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); }, { rootMargin: '500px' }); o.observe(e); return () => o.disconnect(); }, [near]);
  const copy = async () => { setBusy(true); const r = await fetch(`/r/${c.slug}.json`).catch(() => null), j = r?.ok ? await r.json() as { files: { content: string }[] } : null; setBusy(false); if (await copyText(j?.files[0].content ?? `${location.origin}${href}`, j ? `${c.source}.tsx copied` : 'The source did not load. The link was copied')) track('copy', [{ kind: 'component', id: c.id }], 'react'); };
  const act = 'pointer-events-auto grid h-7 w-7 place-items-center rounded-md text-muted hover:!bg-subtle hover:text-ink';
  return (
    <article id={c.id} aria-label={c.name} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} className="group/card relative cursor-pointer rounded-2xl">
      <div ref={box} data-g-style={look} className={`relative overflow-clip rounded-2xl border border-hairline transition-[border-color,background-color] duration-200 ease-out group-hover/card:border-line-strong ${HIGH[columns]} ${ground(look)}`}>
        <div aria-hidden className="absolute inset-0 transition-transform duration-300 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover/card:-translate-y-[3px]">{near && <FitPreview id={c.slug} module={c.module} roomy={columns === 1} moving={over} />}</div>
      </div>
      <div className="flex items-start gap-3 px-1 pt-3.5"><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="text-[15px] leading-5 font-medium tracking-[-0.01em]"><Link href={href} className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent">{c.name}</Link></h2>{c.fresh && <span className="rounded-full bg-accent-soft px-1.5 text-[10px] leading-4 font-medium text-accent-deep">New</span>}</div><p className="mt-1 truncate text-sm text-muted" title={c.note}>{c.note}</p><p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"><span>{c.group}</span>{c.states > 1 && <span>{c.states} variants</span>}<span className="inline-flex items-center gap-1"><I n={icon} size={12} />{moves}</span></p></div></div>
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex rounded-lg border border-line bg-canvas p-0.5 opacity-0 transition-opacity duration-150 group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-coarse:opacity-100"><span className="pointer-events-auto"><FavoriteButton item={{ kind: 'component', id: c.id }} name={c.name} className="hover:!bg-subtle" /></span><span className="pointer-events-auto"><CollectMenu items={[{ kind: 'component', id: c.id }]} triggerClass={act} trigger={<I n="folder-plus" size={15} />} /></span><button className={act} aria-label={`Copy the source of ${c.name}`} title="Copy source" disabled={busy} onClick={copy}><I n="copy" size={15} /></button></div>
    </article>
  );
}
