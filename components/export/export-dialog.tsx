'use client';
import { useState } from 'react';
import { FORMAT_INFO, motionOf, MOTION_MAP, STYLE_INFO, STYLES, renderIcon, type Glyph, type RenderOptions, type StyleId } from '@gr8rstudio/core';
import { exportBatch, type BatchFormat } from '@/lib/export';
import { app } from '@/lib/client/app';
import { LIMITS } from '@/lib/plans';
import { ColorField, I, Modal, NumberBox, Segmented, Slider, Svg } from '../ui';
const FORMATS: [BatchFormat, string][] = [['svg', 'SVG'], ['svg-min', 'SVG, optimized'], ['png', 'PNG'], ['webp', 'WEBP'], ['tsx', 'React TSX'], ['jsx', 'React JSX'], ['vue', 'Vue'], ['svelte', 'Svelte'], ['symbol', 'SVG sprite'], ['animated-svg', 'Animated SVG']];
export function ExportDialog({ open, onClose, list, options, name = 'Gr8r Elements icons', per }: { open: boolean; onClose: () => void; list: Glyph[]; options: RenderOptions; name?: string; per?: (g: Glyph) => RenderOptions }) { return <Modal open={open} onClose={onClose} title={`Export ${list.length} ${list.length === 1 ? 'icon' : 'icons'}`} wide><Body list={list} options={options} name={name} per={per} onClose={onClose} /></Modal>; }
function Body({ list, options, name, per, onClose }: { list: Glyph[]; options: RenderOptions; name: string; per?: (g: Glyph) => RenderOptions; onClose: () => void }) {
  const [f, setF] = useState<BatchFormat>('svg'), [o, setO] = useState<RenderOptions>({ ...options }), [scale, setScale] = useState(1), [file, setFile] = useState(name), [n, setN] = useState(-1);
  const plan = app.use((s) => s.user?.plan) ?? 'free', max = LIMITS[plan].batch, over = list.length > max, bitmap = f === 'png' || f === 'webp', set = (p: RenderOptions) => setO((x) => ({ ...x, ...p }));
  const px = Math.round((o.size ?? 24) * scale);
  const go = async () => { setN(0); const ok = await exportBatch(list, f, o, bitmap ? scale : 1, file, per && ((g) => { const { style: _s, size: _z, ...r } = per(g); return r; }), setN); setN(-1); if (ok) onClose(); };
  return <div className="grid gap-5 sm:grid-cols-[1fr_220px]"><div className="grid content-start gap-3">
    <div><p className="label">Format</p><div role="radiogroup" aria-label="Format" className="flex flex-wrap gap-1.5">{FORMATS.map(([k, l]) => <button key={k} role="radio" aria-checked={f === k} onClick={() => setF(k)} className={`h-8 rounded-md border px-2.5 text-xs font-medium ${f === k ? 'border-accent bg-accent-strong text-white' : 'border-line hover:bg-raised'}`}>{l}</button>)}</div></div>
    <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="x-style">Style</label><select id="x-style" className="field h-8" value={o.style} onChange={(e) => set({ style: e.target.value as StyleId, stroke: undefined })}>{STYLES.map((s) => <option key={s} value={s}>{STYLE_INFO[s].name}</option>)}</select></div><div><label className="label" htmlFor="x-name">File name</label><input id="x-name" className="field h-8" value={file} maxLength={60} onChange={(e) => setFile(e.target.value)} /></div></div>
    <Slider label="Size" value={o.size ?? 24} min={12} max={512} unit="px" onChange={(size) => set({ size })} />
    {bitmap && <div className="grid grid-cols-[84px_1fr] items-center gap-2"><span className="text-xs text-muted">Scale</span><Segmented label="Scale" value={scale} options={[[1, '1x'], [2, '2x'], [3, '3x'], [4, '4x']]} onChange={setScale} /></div>}
    <Slider label="Stroke" value={o.stroke ?? STYLE_INFO[o.style ?? 'line'].stroke} min={0.5} max={3} step={0.25} onChange={(stroke) => set({ stroke })} /><Slider label="Padding" value={o.padding ?? 0} min={0} max={12} step={0.5} onChange={(padding) => set({ padding })} />
    <ColorField label="Color" value={o.color ?? ''} onChange={(color) => set({ color })} onClear={() => set({ color: undefined })} /><ColorField label="Background" empty="None" value={o.background ?? ''} onChange={(background) => set({ background })} onClear={() => set({ background: undefined })} /></div>
    <div className="flex flex-col rounded-lg border border-line bg-raised p-3"><div className="grid grid-cols-4 gap-2">{list.slice(0, 16).map((g) => <span key={g.id} className={`grid aspect-square place-items-center overflow-hidden rounded ${o.background ? '' : 'checker'}`}><Svg aria-hidden html={renderIcon(g, { ...o, ...per?.(g), style: o.style, size: 26, uid: `x-${g.id}`, xmlns: false })} /></span>)}</div>
      <p className="hint mt-3">{f === 'symbol' ? 'One sprite.svg inside a ZIP' : `${list.length} files in category folders`}{bitmap ? `, ${px} x ${px} px` : ''}{f === 'animated-svg' ? `. Each icon carries its own motion, such as ${MOTION_MAP.get(list[0]?.anim)?.name}.` : ''}</p>
      <div className="mt-auto pt-4">{over && <p className="mb-2 text-xs text-bad">Free exports hold {max} icons. Remove {list.length - max} or <a className="underline" href="/pro">upgrade to Pro</a>.</p>}<button className="btn btn-dark w-full" disabled={over || n >= 0 || !list.length} onClick={go}><I n="download" />{n >= 0 ? `Working${n ? `, ${n} of ${list.length}` : ''}` : 'Download ZIP'}</button></div></div></div>;
}
export { FORMAT_INFO, NumberBox };
