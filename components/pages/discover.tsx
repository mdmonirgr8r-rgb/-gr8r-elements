'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CATEGORIES, GLYPH_MAP, GLYPHS, renderIcon, searchGlyphs, STYLE_INFO, STYLES, type StyleId } from '@gr8rstudio/core';
import { findAvatars } from '@/lib/avatars';
import { AGENTIC } from '@/lib/content/agentic';
import { CURATED, EDITOR, RELEASE, STAFF } from '@/lib/content/curated';
import { findGradients } from '@/lib/gradients';
import { GLASS } from '@/lib/content/glass-icons';
import { PACK } from '@/lib/content/pack-icons';
import { MODELS } from '@/lib/content/models';
import { PALETTES } from '@/lib/content/palettes';
import { TEMPLATES } from '@/lib/content/templates';
import { api, app, createCollection, fail, toast, type Ref } from '@/lib/client/app';
import { FavoriteButton } from '../library/marks';
import { ItemCard } from '../library/thumb';
import { Chips, Empty, I, PageHead, Svg } from '../ui';
const TYPES = ['Everything', 'Icons', 'Gradients', '3D Assets', 'Avatars', 'Components', 'Palettes', 'Templates'] as const;
type T = (typeof TYPES)[number];
const has = (q: string, ...s: string[]) => q.toLowerCase().split(/\s+/).every((w) => s.join(' ').toLowerCase().includes(w));
const Head = ({ children, note, href }: { children: string; note?: string; href?: string }) => <div className="mt-12 mb-4 flex items-baseline gap-3"><h2 className="text-base font-semibold tracking-tight">{children}</h2>{note && <p className="hint max-sm:hidden">{note}</p>}{href && <Link href={href} className="ml-auto shrink-0 text-sm font-medium text-accent-deep hover:underline">See all</Link>}</div>;
const art = (id: string, style: StyleId, size: number, uid: string, color?: string, color2?: string) => <Svg aria-hidden html={renderIcon(GLYPH_MAP.get(id)!, { style, size, color, color2, uid, xmlns: false })} />;
export function Discover() {
  const [q, setQ] = useState(''), [type, setType] = useState<T>('Everything'), [style, setStyle] = useState<StyleId | ''>(''), [cat, setCat] = useState(''), filtering = !!q.trim() || type !== 'Everything' || !!style || !!cat;
  return <><PageHead title="Discover" note="Icons, motion, gradients, 3D and code from one library, drawn to work together." />
    <div className="flex flex-wrap items-center gap-2"><label className="relative w-full sm:w-[260px]"><span className="sr-only">Search everything</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input type="search" className="field h-8 pl-8" placeholder="Search every asset" value={q} onChange={(e) => setQ(e.target.value)} /></label><Chips label="Asset type" value={type} options={TYPES} onChange={setType} />
      {(type === 'Icons' || type === 'Everything') && <span className="flex gap-2"><select aria-label="Icon style" className="field !h-8 !w-auto text-xs" value={style} onChange={(e) => setStyle(e.target.value as StyleId)}><option value="">Any style</option>{STYLES.map((s) => <option key={s} value={s}>{STYLE_INFO[s].name}</option>)}</select><select aria-label="Icon category" className="field !h-8 !w-auto text-xs" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Any category</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></span>}</div>
    {filtering ? <Results q={q.trim()} type={type} style={style} cat={cat} /> : <Home />}</>;
}
function Results({ q, type, style, cat }: { q: string; type: T; style: StyleId | ''; cat: string }) {
  const icons = type === 'Icons' || type === 'Everything' ? searchGlyphs(GLYPHS, q, { category: cat || undefined }) : [], only = !!style || !!cat, rest: Ref[] = [], want = (t: T) => type === t || (type === 'Everything' && !only);
  if (want('Gradients')) rest.push(...findGradients(q).slice(0, type === 'Gradients' ? 102 : 8).map((g) => ({ kind: 'gradient' as const, id: g.id })));
  if (want('3D Assets')) rest.push(...PACK.filter((p) => has(q, p.name, p.group, '3d icon model')).slice(0, type === '3D Assets' ? 50 : 8).map((p) => ({ kind: '3d' as const, id: p.id })), ...GLASS.filter((g) => has(q, g.name, g.group, g.emblem, '3d glass icon')).slice(0, type === '3D Assets' ? 50 : 8).map((g) => ({ kind: '3d' as const, id: g.id })), ...MODELS.filter((m) => has(q, m.name, m.kind, m.material, '3d')).map((m) => ({ kind: '3d' as const, id: m.id })));
  if (want('Avatars')) rest.push(...findAvatars(has(q, 'avatar person people profile user character') ? '' : q).slice(0, type === 'Avatars' ? 160 : 4).map((a) => ({ kind: 'avatar' as const, id: a.id })));
  if (want('Components')) rest.push(...AGENTIC.filter((s) => has(q, s.name, s.group, s.note, 'component agentic')).map((s) => ({ kind: 'component' as const, id: s.id })));
  if (want('Palettes')) rest.push(...PALETTES.filter((p) => has(q, p.name, p.use, 'palette color')).map((p) => ({ kind: 'palette' as const, id: p.id })));
  if (want('Templates')) rest.push(...TEMPLATES.filter((t) => has(q, t.name, t.group, 'template')).map((t) => ({ kind: 'template' as const, id: t.id })));
  const s = style || 'line', params = new URLSearchParams({ ...(q && { q }), ...(cat && { category: cat }), ...(style && { style }) });
  return <div aria-live="polite">{!icons.length && !rest.length && <div className="mt-8"><Empty icon="search" title={`Nothing matches “${q}”`}>Try a simpler word or a wider type.</Empty></div>}
    {icons.length > 0 && <><Head href={`/icons?${params}`}>{`${icons.length} ${icons.length === 1 ? 'icon' : 'icons'}`}</Head><ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">{icons.slice(0, type === 'Icons' ? 90 : 18).map((g) => <li key={g.id}><Tile id={g.id} style={s} /></li>)}</ul></>}
    {rest.length > 0 && <><Head>{`${rest.length} other ${rest.length === 1 ? 'asset' : 'assets'}`}</Head><div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{rest.map((r) => <ItemCard key={r.kind + r.id} item={r} actions={<FavoriteButton item={r} name="this item" className="bg-canvas/80" />} />)}</div></>}</div>;
}
function Tile({ id, style, note }: { id: string; style: StyleId; note?: string }) { const g = GLYPH_MAP.get(id)!; return <Link href={`/icons?icon=${id}&style=${style}`} className="grid justify-items-center rounded-lg border border-line px-2 pt-5 pb-3 text-center transition-colors hover:border-line-strong hover:bg-raised">{art(id, style, 36, `d-${style}-${id}-${note ? 'n' : ''}`)}<span className="mt-3 w-full truncate text-xs">{g.name}</span>{note && <span className="text-2xs text-muted">{note}</span>}</Link>; }
type Rank = { id: string; n: number }[];
function Home() {
  const [rank, setRank] = useState<{ downloaded: Rank; trending: Rank; popular: Rank } | null>(null), ready = app.use((s) => s.ready), user = app.use((s) => s.user);
  useEffect(() => { api<{ downloaded: Rank; trending: Rank; popular: Rank }>('rank').then(setRank).catch(() => setRank({ downloaded: [], trending: [], popular: [] })); }, []);
  const keep = async (c: (typeof CURATED)[number]) => { try { const n = await createCollection(c.title, c.icons.map((id) => ({ kind: 'icon', id }))); toast(`${c.title} saved to your collections`, 'ok', { label: 'Open', href: `/collections/${n.id}` }); } catch (e) { fail(e); } };
  const tiles = (l: Rank, empty: string) => <ol className="grid gap-px">{l.length ? l.slice(0, 5).map(({ id, n }, i) => GLYPH_MAP.has(id) && <li key={id}><Link href={`/icons?icon=${id}`} className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-raised"><span className="w-3 text-xs text-muted tabular-nums">{i + 1}</span>{art(id, 'duotone', 26, `rk-${empty.length}-${id}`)}<span className="truncate text-sm">{GLYPH_MAP.get(id)!.name}</span><span className="ml-auto text-xs text-muted tabular-nums">{n}</span></Link></li>) : <li className="px-2 py-3 text-sm text-muted">{rank ? empty : 'Loading'}</li>}</ol>;
  return <><Head note="Hand-picked sets you can save as your own">Featured collections</Head>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{CURATED.map((c) => <article key={c.id} className="flex flex-col overflow-hidden rounded-lg border border-line"><Link href={`/studio/${c.icons[0]}?with=${c.icons.join(',')}&style=${c.style}`} aria-label={`Open ${c.title} in the studio`} className="grid grid-cols-3 place-items-center gap-y-5 px-8 py-7" style={{ background: c.tone }}>{c.icons.map((id) => <span key={id}>{art(id, c.style, 44, `f-${c.id}-${id}`, c.colors[0], c.colors[1])}</span>)}</Link><div className="flex items-center gap-3 border-t border-line p-3"><div className="min-w-0 flex-1"><h3 className="text-sm font-medium">{c.title}</h3><p className="hint truncate">{c.note}</p></div><button className="btn btn-line btn-sm" disabled={!ready} onClick={() => (user ? keep(c) : toast('Sign in to keep collections.', 'plain', { label: 'Sign in', href: '/signin' }))}>Save set</button></div></article>)}</div>
    <Head note="One favorite per style" href="/icons">Staff picks</Head><div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">{STAFF.map((s) => <Tile key={s.id} id={s.id} style={s.style} note={STYLE_INFO[s.style].name} />)}</div>
    <Head note="From the 1.0 release">Recently added</Head><div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">{RELEASE.map((r) => { const x = r; return <ItemCard key={x.kind + x.id} item={x} actions={<FavoriteButton item={x} name="this item" className="bg-canvas/80" />} />; })}</div>
    <Head note="Counted from real activity on this site">What people use</Head><div className="grid gap-x-8 gap-y-6 rounded-lg border border-line p-4 md:grid-cols-3">{([['Trending this week', 'trending', 'No copies or downloads in the last 7 days.'], ['Most downloaded', 'downloaded', 'Nothing has been downloaded yet.'], ['Popular', 'popular', 'No icons have been opened yet.']] as const).map(([t, k, e]) => <section key={k} aria-label={t}><h3 className="px-2 pb-2 text-sm font-medium">{t}</h3>{tiles(rank?.[k] ?? [], e)}</section>)}</div>
    <Head>Editor’s picks</Head><div className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">{EDITOR.map((e) => <div key={e.id}><ItemCard item={e} actions={<FavoriteButton item={e} name="this item" className="bg-canvas/80" />} /><p className="hint mt-1">{e.why}</p></div>)}</div></>;
}
