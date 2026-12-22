'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { FORMAT_INFO, FORMATS, GLYPH_MAP, MOTION_MAP, type Format, type RenderOptions, type StyleId } from '@lumora/core';
import { copyIcon, downloadIcon } from '@/lib/export';
import { look, lookOptions, visited } from '@/lib/client/app';
import { glyphs } from '@/lib/client/selection';
import { sound } from '@/lib/audio/manager';
import { ExportDialog } from '../export/export-dialog';
import { MenuButton } from '../layout/shell';
import { CollectMenu, FavoriteButton } from '../library/marks';
import { SoundControl } from '../sound/sound-control';
import { I, Popover, Segmented } from '../ui';
import { Canvas } from './canvas';
import { Inspector } from './inspector';
import { Layers } from './layers';
import { forIcon, useDoc } from './state';
export function Studio({ id, style, extra }: { id: string; style?: StyleId; extra: string[] }) {
  const { doc, edit, undo, redo, canRedo, canUndo } = useDoc({ ids: [id, ...extra.filter((x) => x !== id)], o: { style: style ?? 'line', size: 48 }, layers: {}, order: {}, motion: GLYPH_MAP.get(id)!.anim });
  const [active, setActive] = useState(id), [play, setPlay] = useState(0), [open, setOpen] = useState(false), [tab, setTab] = useState<'layers' | 'canvas' | 'inspect'>('canvas');
  const cur = doc.ids.includes(active) ? active : doc.ids[0], g = GLYPH_MAP.get(cur)!, o = forIcon(doc, cur), out: RenderOptions = { ...o, motion: MOTION_MAP.get(doc.motion) };
  useEffect(() => { visited(GLYPH_MAP.get(id)!); const l = look.get(); if (l.color || l.stroke) edit((d) => ({ ...d, o: { ...lookOptions(l), style: d.o.style, size: 48, stroke: undefined, color: l.color || undefined } }), 'init'); }, [id]); // eslint-disable-line
  useEffect(() => { const k = (e: KeyboardEvent) => { if (!(e.metaKey || e.ctrlKey) || (e.target as HTMLElement).matches('input:not([type=range]):not([type=color]),textarea')) return; if (e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } if (e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [undo, redo]);
  const set = useCallback((p: RenderOptions, key: string) => edit((d) => ({ ...d, o: { ...d.o, ...p } }), key), [edit]), go = () => { setPlay((v) => v + 1); sound.play('animation'); };
  return <div className="flex h-dvh min-h-0 flex-col"><header className="flex h-14 shrink-0 items-center gap-1.5 border-b border-line px-3"><MenuButton /><Link href="/icons" className="btn btn-ghost btn-icon" aria-label="Back to icons"><I n="arrow-left" /></Link><h1 className="truncate text-sm font-semibold">{doc.ids.length > 1 ? `${g.name} and ${doc.ids.length - 1} more` : g.name}</h1><FavoriteButton item={{ kind: 'icon', id: cur }} name={g.name} className="hover:!bg-subtle" />
    <span className="flex-1" /><button className="btn btn-ghost btn-icon" aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo}><I n="undo" /></button><button className="btn btn-ghost btn-icon" aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo}><I n="redo" /></button><button className="btn btn-ghost btn-sm max-md:hidden" onClick={() => edit((d) => ({ ...d, o: { style: d.o.style, size: 48 }, layers: {}, order: {}, motion: g.anim }))}><I n="refresh" />Reset</button><SoundControl /><div className="max-md:hidden"><CollectMenu items={doc.ids.map((x) => ({ kind: 'icon', id: x }))} triggerClass="btn btn-line btn-icon" trigger={<I n="folder-plus" />} /></div>
    <Popover label="Copy as code" width={200} trigger={<><I n="copy" /><span className="max-sm:hidden">Copy</span></>}>{(close) => <div className="-m-1.5 grid">{FORMATS.map((f: Format) => <button key={f} className="nav text-left" onClick={() => { copyIcon(g, f, out); close(); }}>{FORMAT_INFO[f].name}</button>)}</div>}</Popover>
    {doc.ids.length === 1 ? <Popover label="Download" width={200} triggerClass="btn btn-dark btn-sm" trigger={<><I n="download" /><span className="max-sm:hidden">Export</span></>}>{(close) => <Single onPick={(f, s) => { downloadIcon(g, f, out, s); close(); }} size={o.size ?? 48} />}</Popover> : <button className="btn btn-dark btn-sm" onClick={() => setOpen(true)}><I n="download" />Export {doc.ids.length}</button>}</header>
    <div className="border-b border-line p-2 lg:hidden"><Segmented label="Studio panel" value={tab} onChange={setTab} options={[['layers', 'Layers'], ['canvas', 'Canvas'], ['inspect', 'Inspect']]} /></div>
    <div className="flex min-h-0 flex-1"><aside aria-label="Icons and layers" className={`shrink-0 border-line lg:block lg:w-[232px] lg:border-r ${tab === 'layers' ? 'w-full' : 'hidden'}`}><Layers list={glyphs(doc.ids)} active={g} o={o} of={(x) => forIcon(doc, x)} onActive={setActive} onAdd={(x) => { edit((d) => (d.ids.includes(x) ? d : { ...d, ids: [...d.ids, x] })); sound.play('select'); }} onRemove={(x) => edit((d) => ({ ...d, ids: d.ids.filter((y) => y !== x) }))} onLayer={(n, e, key) => edit((d) => ({ ...d, layers: { ...d.layers, [cur]: { ...d.layers[cur], [n]: { ...d.layers[cur]?.[n], ...e } } } }), key)} onOrder={(names) => edit((d) => ({ ...d, order: { ...d.order, [cur]: names } }))} /></aside>
      <div className={`min-w-0 flex-1 lg:flex ${tab === 'canvas' ? 'flex' : 'hidden'}`}><Canvas g={g} o={o} motion={doc.motion} play={play} onPlay={go} /></div>
      <aside aria-label="Inspector" className={`shrink-0 border-line lg:block lg:w-[292px] lg:border-l ${tab === 'inspect' ? 'w-full' : 'hidden'}`}><Inspector g={g} o={doc.o} motion={doc.motion} set={set} load={(p) => edit((d) => ({ ...d, o: { size: d.o.size, ...p } }))} setMotion={(motion) => { edit((d) => ({ ...d, motion })); setTimeout(go); }} onPlay={go} /></aside></div>
    <ExportDialog open={open} onClose={() => setOpen(false)} list={glyphs(doc.ids)} options={doc.o} per={(x) => ({ layers: doc.layers[x.id], order: doc.order[x.id], motion: MOTION_MAP.get(doc.motion) })} name="Lumora studio" /></div>;
}
function Single({ onPick, size }: { onPick: (f: 'svg' | 'svg-min' | 'animated-svg' | 'tsx' | 'png' | 'webp', scale: number) => void; size: number }) { const [s, setS] = useState(1); return <><p className="label">Vector and code</p><div className="grid gap-1">{([['svg', 'SVG, layered'], ['svg-min', 'SVG, optimized'], ['animated-svg', 'Animated SVG'], ['tsx', 'React TSX']] as const).map(([f, l]) => <button key={f} className="nav text-left" onClick={() => onPick(f, 1)}>{l}</button>)}</div><p className="label mt-2 border-t border-line pt-3">Image, {size * s} px</p><Segmented label="Scale" value={s} options={[[1, '1x'], [2, '2x'], [3, '3x'], [4, '4x']]} onChange={setS} /><div className="mt-1.5 grid grid-cols-2 gap-1.5"><button className="btn btn-line btn-sm" onClick={() => onPick('png', s)}>PNG</button><button className="btn btn-line btn-sm" onClick={() => onPick('webp', s)}>WEBP</button></div></>; }
