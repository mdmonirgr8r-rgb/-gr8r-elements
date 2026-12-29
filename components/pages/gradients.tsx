'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { findGradients, GRADIENT_MAP, GRADIENTS, huesOf, SETS, type Gradient, type SceneId } from '@/lib/gradients';
import { sound } from '@/lib/audio/manager';
import { app, fail, local, toast, track } from '@/lib/client/app';
import { save } from '@/lib/export';
import { GradientDetail } from '../gradients/detail';
import { holdCards, LiveTile } from '../gradients/live';
import { FavoriteButton } from '../library/marks';
import { Empty, I, PageHead, Segmented } from '../ui';
type Tab = '' | SceneId | 'saved' | 'recent';
const KEYS = Object.keys(SETS) as SceneId[], HUES = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Neutral'].filter((h) => GRADIENTS.some((g) => huesOf(g).includes(h as never)));
export function Gradients({ params }: { params: Record<string, string> }) {
  const [tab, setTab] = useState<Tab>((params.set in SETS || params.set === 'saved' || params.set === 'recent' ? params.set : '') as Tab), [q, setQ] = useState(params.q ?? ''), [hue, setHue] = useState(HUES.includes(params.color) ? params.color : ''), [moving, setMoving] = useState(params.motion !== 'still'), [open, setOpen] = useState(GRADIENT_MAP.has(params.open) ? params.open : ''), [word] = useState(params.look ?? ''), [busy, setBusy] = useState('');
  const dq = useDeferredValue(q), favorites = app.use((s) => s.favorites), recent = local.use((s) => s.recentGradients), tabs = useRef<HTMLDivElement>(null);
  const found = useMemo(() => findGradients(dq).filter((g) => !hue || huesOf(g).includes(hue as never)), [dq, hue]);
  const list = useMemo(() => (tab === 'saved' ? favorites.flatMap((f) => (f.kind === 'gradient' && found.find((g) => g.id === f.id)) || []) : tab === 'recent' ? recent.flatMap((id) => found.find((g) => g.id === id) ?? []) : tab ? found.filter((g) => g.set === tab) : found), [found, tab, favorites, recent]);
  const any = !!q.trim() || !!hue, shown = GRADIENT_MAP.get(open), clear = () => { setQ(''); setHue(''); };
  useEffect(() => { const t = setTimeout(() => { const u = new URLSearchParams(Object.entries({ set: tab, q: q.trim(), color: hue, motion: moving ? '' : 'still', open }).filter(([, v]) => v)); history.replaceState(history.state, '', `${location.pathname}${u.size ? `?${u}` : ''}`); }, 150); return () => clearTimeout(t); }, [tab, q, hue, moving, open]);
  useEffect(() => { holdCards(!!shown); return () => holdCards(false); }, [shown]);
  useEffect(() => { const e = tabs.current?.querySelector<HTMLElement>('[aria-pressed=true]'); if (e) tabs.current!.scrollTo({ left: e.offsetLeft - 60 }); }, [tab]);
  const zip = async (name: string, l: readonly Gradient[]) => { setBusy(name); try { const [{ gradientPictures }, { zipSync }] = await Promise.all([import('@/lib/gradients/export'), import('fflate')]), f: Record<string, Uint8Array> = {}; await gradientPictures(l, 2560, 1440, async (g, b) => { f[`${g.id}.png`] = new Uint8Array(await b.arrayBuffer()); }); save(new Blob([zipSync(f, { level: 0 }) as BlobPart], { type: 'application/zip' }), `${name.toLowerCase()}-gradients.zip`); sound.play('download'); toast(`${name} downloaded`); track('download', l.map((g) => ({ kind: 'gradient', id: g.id })), 'png'); } catch (e) { fail(e); } setBusy(''); };
  const grid = (l: readonly Gradient[], first = false) => <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">{l.map((g, i) => <li key={g.id} className="min-w-0"><Card g={g} moving={moving} eager={first && i < 6} onOpen={setOpen} /></li>)}</ul>;
  const section = (k: SceneId, first: boolean) => { const l = list.filter((g) => g.set === k), s = SETS[k]; return l.length ? <section key={k} aria-label={s.name} className="mb-14"><div className="mb-4 flex items-end gap-4"><div className="min-w-0 flex-1"><h2 className="text-lg font-medium tracking-tight">{s.name}</h2><p className="mt-0.5 text-sm text-muted">{s.note}</p></div><button className="btn btn-line btn-sm shrink-0" disabled={!!busy} aria-label={busy === s.name ? `Drawing ${s.name}` : `Download ${l.length} PNG from ${s.name}`} onClick={() => zip(s.name, l)}><I n="download" />{busy === s.name ? 'Drawing' : `${l.length} PNG`}</button></div>{grid(l, first)}</section> : null; };
  return (
    <>
      <PageHead title="Animated Gradients" note={`${GRADIENTS.length} live backgrounds in ${KEYS.length} collections. Change the colors, then take a picture, a seamless loop or the code.`} />
      <div className="sticky top-14 z-30 -mx-4 mb-6 bg-canvas/92 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 basis-52 sm:max-w-[320px]"><span className="sr-only">Search gradients</span><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input type="search" className="field !h-8 border-transparent !bg-subtle pl-8" placeholder="Search by name, look or color" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="ml-auto flex items-center gap-2 max-sm:w-full"><select aria-label="Color" className="field !h-8 !w-auto text-xs max-sm:min-w-0 max-sm:flex-1" value={hue} onChange={(e) => setHue(e.target.value)}><option value="">Any color</option>{HUES.map((h) => <option key={h}>{h}</option>)}</select><Segmented label="Motion" value={moving ? 'on' : 'off'} options={[['on', 'Moving'], ['off', 'Still']]} onChange={(v) => setMoving(v === 'on')} /></div>
        </div>
        <div ref={tabs} role="group" aria-label="Collection" className="relative mt-3 flex gap-1 overflow-x-auto pr-8 [scrollbar-width:none]">{([['', 'All'], ...KEYS.map((k) => [k, SETS[k].name] as const), ['saved', 'Favorites'], ['recent', 'Recently used']] as const).map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => { setTab(k as Tab); sound.play('click'); scrollTo({ top: 0 }); }} className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2 pointer-coarse:h-10 ${tab === k ? 'bg-ink font-medium text-canvas' : 'text-muted hover:bg-subtle hover:text-ink'} ${k === 'saved' ? 'ml-3' : ''}`}>{k === 'saved' ? <I n="heart" size={12} /> : k === 'recent' ? <I n="clock" size={12} /> : null}{l}</button>)}</div>
      </div>
      <p role="status" className={any ? 'mb-4 text-sm text-muted' : 'sr-only'}>{list.length} {list.length === 1 ? 'gradient' : 'gradients'}{any && <button className="ml-3 font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink" onClick={clear}>Clear all</button>}</p>
      {!list.length ? (tab === 'saved' && !any ? <Empty icon="heart" title="No favorites yet">Press the heart on a gradient to keep it here.<div className="mt-4"><button className="btn btn-dark btn-sm" onClick={() => setTab('')}>See all gradients</button></div></Empty> : tab === 'recent' && !any ? <Empty icon="clock" title="Nothing used yet">Gradients that you open are listed here, in this browser only.<div className="mt-4"><button className="btn btn-dark btn-sm" onClick={() => setTab('')}>See all gradients</button></div></Empty> : <Empty icon="search" title={q ? `Nothing matches “${q}”` : 'Nothing matches these filters'}>Try a color or a mood, for example “blue” or “smoke”.<div className="mt-4"><button className="btn btn-line btn-sm" onClick={() => { clear(); setTab(''); }}>Clear all</button></div></Empty>)
        : any || tab === 'saved' || tab === 'recent' ? grid(list, true) : KEYS.map((k, i) => section(k, i === 0 || k === tab))}
      {shown && <GradientDetail key={shown.id} g={shown} word={shown.id === params.open ? word : ''} list={list.includes(shown) ? list : GRADIENTS} onOpen={setOpen} onClose={() => setOpen('')} />}
    </>
  );
}
/** One target: the button covers the whole card. The heart and the download stand above it. */
function Card({ g, moving, eager, onOpen }: { g: Gradient; moving: boolean; eager: boolean; onOpen: (id: string) => void }) {
  const [hot, setHot] = useState(false), [busy, setBusy] = useState(false);
  const png = async () => { setBusy(true); try { const { gradientPicture } = await import('@/lib/gradients/export'); save(await gradientPicture(g, g.look, 1920, 1080, 'png'), `${g.id}-1920x1080.png`); sound.play('download'); toast(`${g.name} downloaded`); track('download', [{ kind: 'gradient', id: g.id }], 'png'); } catch (e) { fail(e); } setBusy(false); };
  return (
    <article id={`gradient-${g.id}`} aria-label={g.name} className="group/a relative" onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(true)} onPointerLeave={() => setHot(false)}>
      <div className="relative aspect-[16/10] overflow-clip rounded-2xl bg-subtle" style={{ backgroundColor: g.look.colors[1] }}><LiveTile g={g} moving={moving} hot={hot} eager={eager} /></div>
      <div className="flex items-center gap-3 px-0.5 pt-2.5"><h3 className="min-w-0 flex-1 truncate text-sm font-medium"><button className="cursor-pointer outline-none after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent" onClick={() => onOpen(g.id)}>{g.name}</button></h3><span aria-hidden className="flex shrink-0 overflow-hidden rounded-full border border-hairline">{g.look.colors.map((c, i) => <span key={i} className="h-3 w-3.5" style={{ background: c }} />)}</span></div>
      <div className="pointer-events-none absolute top-2 right-2 z-20 flex rounded-lg border border-line bg-canvas p-0.5 opacity-0 transition-opacity duration-150 group-focus-within/a:opacity-100 group-hover/a:opacity-100 pointer-coarse:opacity-100"><span className="pointer-events-auto"><FavoriteButton item={{ kind: 'gradient', id: g.id }} name={g.name} className="hover:!bg-subtle pointer-coarse:!h-10 pointer-coarse:!w-10" /></span><button className="pointer-events-auto grid size-7 cursor-pointer place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink pointer-coarse:hidden" disabled={busy} aria-label={`Download ${g.name} as PNG`} title="Download PNG" onClick={png}><I n="download" size={14} /></button></div>
    </article>
  );
}
