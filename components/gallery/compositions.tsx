'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CodeBlock } from '@/components/gr8r/code-block';
import type { Composition } from '@/catalog/compositions';
import { copyText } from '@/lib/export';
import { view, useDark } from '@/lib/client/theme';
import { useSize } from '@/lib/gr8r/hooks';
import { Chips, I, Segmented } from '../ui';
import { Canvas } from './canvas';
import { IconBtn, LookSwitch, SizeBar, useStage } from './detail';
import { Properties, type InspectOptions } from './inspector';
import type { Info } from './measure';
/** Blocks and screens: live in small, at their real width. */
export function Compositions({ list }: { list: Composition[] }) {
  const groups = ['All', ...new Set(list.map((c) => c.group))], [g, setG] = useState('All'), block = list[0]?.kind === 'block';
  return <><div className="mb-5 flex flex-wrap items-center gap-3"><Chips label="Group" value={g} options={groups} onChange={setG} /><span className="ml-auto"><LookSwitch /></span></div><ul className={`grid gap-5 ${block ? 'lg:grid-cols-2' : 'md:grid-cols-2 min-[74rem]:grid-cols-3'}`}>{list.filter((c) => g === 'All' || c.group === g).map((c) => <li key={c.id} className="min-w-0"><Thumb c={c} /></li>)}</ul></>;
}
function Thumb({ c }: { c: Composition }) {
  const [box, size] = useSize<HTMLDivElement>(), [near, setNear] = useState(false), frame = useRef<HTMLIFrameElement>(null), look = view.use((s) => s.look), dark = useDark(), W = c.kind === 'block' ? 900 : 1280, H = c.kind === 'block' ? 560 : 800, k = size.width / W, href = `/components/${c.kind}s/${c.id}`;
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); }, { rootMargin: '300px' }); o.observe(e); return () => o.disconnect(); }, [near, box]);
  const send = () => frame.current?.contentWindow?.postMessage({ type: 'gr8r-set', theme: dark ? 'dark' : 'light', look }, location.origin); useEffect(send, [dark, look, near]);
  return <article aria-label={c.name} className="overflow-hidden rounded-lg border border-line bg-canvas transition-[border-color] duration-150 hover:border-line-strong"><div ref={box} className="relative overflow-hidden border-b border-line bg-raised" style={{ aspectRatio: `${W} / ${H}` }}>{near && k > 0 && <iframe ref={frame} inert tabIndex={-1} title={`${c.name}, live in small`} src={`/preview/${c.id}?theme=${dark ? 'dark' : 'light'}&style=${look}`} onLoad={() => setTimeout(send, 300)} className="pointer-events-none origin-top-left" style={{ width: W, height: H, transform: `scale(${k})` }} />}<Link href={href} aria-label={`Open ${c.name}`} className="absolute inset-0" /></div><div className="p-3.5"><h2 className="text-sm font-semibold"><Link href={href} className="hover:underline">{c.name}</Link></h2><p className="hint mt-0.5 line-clamp-2">{c.description}</p></div></article>;
}
export function CompositionDetail({ c, source, parts }: { c: Composition; source: string; parts: { id: string; name: string }[] }) {
  const s = useStage(), [tab, setTab] = useState<'preview' | 'code'>('preview'), [inspect, setInspect] = useState(false), [opt, setOpt] = useState<InspectOptions>({ rulers: true, spacing: true, grid: false }), [info, setInfo] = useState<Info | null>(null), [replay, setReplay] = useState(0), [live, setLive] = useState(''), full = useRef<HTMLDivElement>(null);
  const w = s.width || (c.kind === 'screen' ? 1440 : 0), device = s.width > 0 && s.width < 600 ? 'phone' as const : s.width >= 600 && s.width < 1000 ? 'tablet' as const : '' as const, height = c.kind === 'screen' ? (device === 'phone' ? 844 : device === 'tablet' ? 1024 : 900) : undefined;
  return <><section ref={full} aria-label="Live preview" className="overflow-hidden rounded-lg border border-line bg-canvas [&:fullscreen]:overflow-auto"><div className="flex flex-wrap items-center gap-2 border-b border-line p-2"><Segmented label="View" value={tab} options={[['preview', 'Preview'], ['code', 'Code']]} onChange={setTab} />{tab === 'preview' && <><LookSwitch /><IconBtn n={s.dark ? 'moon' : 'sun'} label={s.dark ? 'Show in light' : 'Show in dark'} onClick={() => s.setDark(!s.dark)} /><SizeBar s={s} live={live} /></>}<div className="ml-auto flex items-center gap-1">{tab === 'preview' && <><IconBtn n="refresh" label="Start again" onClick={() => setReplay((n) => n + 1)} /><IconBtn n="expand" label="Full screen" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : full.current?.requestFullscreen())} /><button className={`btn btn-sm ${inspect ? 'btn-dark' : 'btn-line'}`} aria-pressed={inspect} onClick={() => { setInspect(!inspect); setInfo(null); }}><I n="ruler" size={15} />Inspect</button><a className="btn btn-line btn-sm max-md:hidden" href={`/preview/${c.id}?theme=${s.dark ? 'dark' : 'light'}&style=${s.look}`} target="_blank">Open alone</a></>}<button className="btn btn-line btn-sm" onClick={() => copyText(source, `${c.name} copied`)}><I n="copy" size={15} />Copy</button></div></div>
    {tab === 'preview' ? <div className={inspect ? 'xl:grid xl:grid-cols-[minmax(0,1fr)_264px]' : ''}><Canvas id={c.id} name={c.name} dark={s.dark} look={s.look} width={w} onWidth={s.setWidth} height={height} device={device} replay={replay} inspect={inspect ? opt : null} info={info} onInfo={setInfo} onSize={(a, b, k) => setLive(`${a} × ${b}${k < 1 ? `, shown at ${Math.round(k * 100)}%` : ''}`)} />{inspect && <aside aria-label="Inspector" className="border-line max-xl:border-t xl:relative xl:border-l"><div className="xl:absolute xl:inset-0">{<Properties info={info} options={opt} onOptions={setOpt} />}</div></aside>}</div> : <div className="p-3"><CodeBlock lang="tsx" title={`${c.id}.tsx`} code={source} numbers maxHeight={680} /></div>}</section>
    <p className="hint mt-3">Sample data, no AI and no network. You can press everything.</p><h2 className="mt-9 mb-3 text-lg font-semibold tracking-tight">Made of</h2><ul className="flex flex-wrap gap-1.5">{parts.map((p) => <li key={p.id}><Link href={`/components/${p.id}`} className="btn btn-line btn-sm">{p.name}</Link></li>)}</ul></>;
}
