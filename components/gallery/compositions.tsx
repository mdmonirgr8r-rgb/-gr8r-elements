'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CodeBlock } from '@/components/gr8r/code-block';
import type { Composition } from '@/catalog/compositions';
import { copyText } from '@/lib/export';
import { view, useDark } from '@/lib/client/theme';
import { useSize } from '@/lib/gr8r/hooks';
import { Chips, Segmented } from '../ui';
import { Canvas } from './canvas';
import { Bar, fullscreen, LookSwitch, Rule, showAbove, Side, SizeTools, Split, ThemeTool, Tool, useStage, VIEWS } from './tools';
import { LAYERS, Properties, type InspectOptions } from './inspector';
import type { Info } from './measure';
/** Blocks and screens: live in small, at their real width. */
export function Compositions({ list }: { list: Composition[] }) {
  const groups = ['All', ...new Set(list.map((c) => c.group))], [g, setG] = useState('All'), block = list[0]?.kind === 'block';
  return <><div className="mb-5 flex flex-wrap items-center gap-3"><Chips label="Group" value={g} options={groups} onChange={setG} /><span className="ml-auto"><LookSwitch /></span></div><ul className={`grid gap-x-5 gap-y-8 ${block ? 'lg:grid-cols-2' : 'md:grid-cols-2 min-[74rem]:grid-cols-3'}`}>{list.filter((c) => g === 'All' || c.group === g).map((c) => <li key={c.id} className="min-w-0"><Thumb c={c} /></li>)}</ul></>;
}
function Thumb({ c }: { c: Composition }) {
  const [box, size] = useSize<HTMLDivElement>(), [near, setNear] = useState(false), frame = useRef<HTMLIFrameElement>(null), look = view.use((s) => s.look), dark = useDark(), W = c.kind === 'block' ? 900 : 1280, H = c.kind === 'block' ? 560 : 800, k = size.width / W, href = `/components/${c.kind}s/${c.id}`;
  useEffect(() => { const e = box.current; if (!e || near) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); }, { rootMargin: '300px' }); o.observe(e); return () => o.disconnect(); }, [near, box]);
  const send = () => frame.current?.contentWindow?.postMessage({ type: 'gr8r-set', theme: dark ? 'dark' : 'light', look }, location.origin); useEffect(send, [dark, look, near]);
  return <article aria-label={c.name} className="group/card relative"><div ref={box} className="relative overflow-hidden rounded-2xl border border-line bg-raised transition-[border-color] duration-200 group-hover/card:border-line-strong" style={{ aspectRatio: `${W} / ${H}` }}>{near && k > 0 && <iframe ref={frame} inert tabIndex={-1} title={`${c.name}, live in small`} src={`/preview/${c.id}?theme=${dark ? 'dark' : 'light'}&style=${look}`} onLoad={() => setTimeout(send, 300)} className="pointer-events-none origin-top-left" style={{ width: W, height: H, transform: `scale(${k})` }} />}</div><div className="px-1 pt-3.5"><h2 className="text-[15px] leading-5 font-medium tracking-[-0.01em]"><Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent">{c.name}</Link></h2><p className="mt-1 line-clamp-2 text-sm text-muted">{c.description}</p></div></article>;
}
export function CompositionDetail({ c, source, parts }: { c: Composition; source: string; parts: { id: string; name: string }[] }) {
  const s = useStage(), [tab, setTab] = useState<'preview' | 'code'>('preview'), [inspect, setInspect] = useState(false), [opt, setOpt] = useState<InspectOptions>(LAYERS), [info, setInfo] = useState<Info | null>(null), [replay, setReplay] = useState(0), [live, setLive] = useState(''), full = useRef<HTMLDivElement>(null);
  const w = s.width || (c.kind === 'screen' ? 1440 : 0), device = s.width > 0 && s.width < 600 ? 'phone' as const : s.width >= 600 && s.width < 1000 ? 'tablet' as const : '' as const, height = c.kind === 'screen' ? (device === 'phone' ? 844 : device === 'tablet' ? 1024 : 900) : undefined;
  const close = () => { setInspect(false); setInfo(null); };
  return <><section ref={full} aria-label="Live preview" className="overflow-x-clip rounded-2xl border border-line bg-canvas [&:fullscreen]:overflow-auto [&:fullscreen]:rounded-none">
    <Bar left={<Segmented label="View" value={tab} options={VIEWS} onChange={setTab} />} center={tab === 'preview' && <><LookSwitch /><ThemeTool s={s} /></>} right={<>{tab === 'preview' && <><SizeTools s={s} /><Rule /><Tool n="refresh" label="Start again" onClick={() => setReplay((n) => n + 1)} /><Tool n="expand" label="Full screen" onClick={() => fullscreen(full.current)} /><Tool n="ruler" label="Inspect" on={inspect} onClick={() => { setInspect(!inspect); setInfo(null); if (!inspect) showAbove(full.current); }} /><Rule /></>}<Tool n="copy" label="Copy the source" end onClick={() => copyText(source, `${c.name} copied`)} /></>} />
    {tab === 'preview' ? <Split side={inspect && <Side label="Inspector" title={info ? info.words || `<${info.kind}>` : 'Inspect'} note={info ? `${info.words ? `${info.kind}, ` : ''}${Math.round(info.box.w)} × ${Math.round(info.box.h)}` : live} onClose={close}><Properties info={info} options={opt} onOptions={setOpt} /></Side>}><Canvas id={c.id} name={c.name} dark={s.dark} look={s.look} width={w} onWidth={s.setWidth} height={height} device={device} replay={replay} inspect={inspect ? opt : null} info={info} onInfo={setInfo} onSize={(a, b, k) => setLive(`${a} × ${b}${k < 1 ? `, shown at ${Math.round(k * 100)}%` : ''}`)} /></Split> : <div className="p-3"><CodeBlock lang="tsx" title={`${c.id}.tsx`} code={source} numbers maxHeight={680} /></div>}</section>
    <p className="hint mt-3"><span role="status" aria-label="Size now" className="tabular-nums">{live}. </span><a className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink" href={`/preview/${c.id}?theme=${s.dark ? 'dark' : 'light'}&style=${s.look}`} target="_blank">Open alone</a>. Sample data, without a model and without a network. Navigation, filters, menus and forms work. Buttons that would create something in your product wait for your code.</p>{parts.length > 0 && <h2 className="mt-9 mb-3 text-lg font-semibold tracking-tight">Made of</h2>}<ul className="flex flex-wrap gap-1.5">{parts.map((p) => <li key={p.id}><Link href={`/components/${p.id}`} className="btn btn-line btn-sm">{p.name}</Link></li>)}</ul></>;
}
