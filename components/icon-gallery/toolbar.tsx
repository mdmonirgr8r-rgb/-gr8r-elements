'use client';
import { useRef } from 'react';
import { PALETTE, STYLE_INFO, STYLES, GLYPH_MAP, renderIcon, type StyleId } from '@gr8rstudio/core';
import { look } from '@/lib/client/app';
import { clearSelection, selection } from '@/lib/client/selection';
import { sound } from '@/lib/audio/manager';
import { MenuButton, useSlash } from '../layout/shell';
import { SoundControl } from '../sound/sound-control';
import { ColorField, I, NumberBox, Popover, Segmented, Slider, Svg } from '../ui';
import { ShapeSearch } from './shape-search';
export const twoTone = (s: StyleId) => ['glass', 'layered', 'color', 'soft', '3d', 'outline-duo', 'fill-duo', 'duotone'].includes(s);
export const strokable = (s: StyleId) => s !== 'pixel';
export function Toolbar({ q, setQ, onShape, shaped }: { q: string; setQ: (q: string) => void; onShape: (s: [number, number][][] | null) => void; shaped: boolean }) {
  const l = look.use((s) => s), selecting = selection.use((s) => s.on), ref = useRef<HTMLInputElement>(null); useSlash(ref);
  return <div className="shrink-0 border-b border-line">
    <div className="flex h-14 items-center gap-2 px-3"><MenuButton />
      <div className="relative min-w-0 flex-1 sm:max-w-[380px]"><span className="pointer-events-none absolute top-2 left-2.5 text-muted"><I n="search" /></span><input ref={ref} type="search" aria-label="Search icons by name, shape or meaning" placeholder="Search by name, shape or meaning" className="field h-8 pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden" value={q} onChange={(e) => setQ(e.target.value)} /><ShapeSearch onSearch={onShape} active={shaped} /></div>
      <div className="ml-auto flex items-center gap-1.5"><Swatches />
        <button className="btn btn-line btn-sm" aria-label="Select" aria-pressed={selecting} onClick={() => (selecting ? clearSelection() : (selection.set({ on: true }), sound.play('select')))}><I n="cursor" /><span className="max-sm:hidden">Select</span></button><SoundControl /></div></div>
    <div className="flex h-11 items-center gap-3 border-t border-line pr-3 pl-3"><StyleStrip />
      <div className="ml-auto flex shrink-0 items-center gap-1.5"><Popover label={`${l.size}px, size, stroke and grid`} title="Size and grid" width={296} trigger={<><I n="sliders" /><span className="tabular-nums">{l.size}px</span></>}>
        <p className="label">Size</p><Segmented label="Size" value={l.size} options={[16, 24, 32, 48].map((n) => [n, String(n)] as const)} onChange={(size) => look.set({ size })} />
        <div className="mt-2"><Slider label="Custom" value={l.size} min={12} max={96} unit="px" onChange={(size) => look.set({ size })} /></div>
        {strokable(l.style) && <div className="mt-1 flex items-center"><div className="flex-1"><Slider label="Stroke" value={l.stroke || STYLE_INFO[l.style].stroke} min={0.5} max={3} step={0.25} onChange={(stroke) => look.set({ stroke })} /></div></div>}
        {l.style === 'pixel' && <div className="mt-2"><p className="label">Pixel grid</p><Segmented label="Pixel grid" value={l.pixels} options={[[16, '16'], [24, '24'], [32, '32']]} onChange={(pixels) => look.set({ pixels })} /></div>}
        <div className="mt-3 border-t border-line pt-3"><p className="label">Grid</p><Segmented label="Grid density" value={l.density} options={[['compact', 'Compact'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']]} onChange={(density) => look.set({ density })} /></div>
        <button className="btn btn-line btn-sm mt-3 w-full" onClick={() => look.set({ size: 32, stroke: 0, color: '', color2: '', density: 'comfortable', pixels: 24 })}>Reset appearance</button></Popover></div></div>
  </div>;
}
const all = [['', 'Default colors'], ['#171717', 'Ink'], ...Object.entries(PALETTE).filter(([k]) => k !== 'slate').map(([k, v]) => [v[0], k[0].toUpperCase() + k.slice(1)])];
function Swatches() {
  const { color, color2, style } = look.use((s) => s), custom = !!color && !all.some(([c]) => c === color);
  const sw = (c: string, name: string) => <button key={name} aria-label={name} title={name} aria-pressed={color === c} onClick={() => { look.set({ color: c, color2: '' }); sound.play('click'); }} className="grid h-6 w-6 place-items-center rounded-full"><span className={`h-4 w-4 rounded-full transition-transform ${color === c ? 'ring-2 ring-accent ring-offset-2' : 'hover:scale-115'}`} style={{ background: c || 'conic-gradient(#625bee, #2f7bff, #12a594, #f59a12, #f2553d, #e5489b, #625bee)' }} /></button>;
  return <><div role="group" aria-label="Icon color" className="hidden items-center xl:flex">{all.map(([c, n]) => sw(c, n))}</div>
    <Popover label="Custom color" title="Custom color" width={236} triggerClass="btn btn-line btn-icon" trigger={custom || color2 ? <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: twoTone(style) && color2 ? `linear-gradient(135deg, ${color || '#171717'} 50%, ${color2} 50%)` : color }} /> : <I n="eyedropper" />}>
      <div className="mb-3 flex flex-wrap gap-1 xl:hidden">{all.map(([c, n]) => sw(c, n))}</div>
      <ColorField label="Primary" value={color} onChange={(v) => look.set({ color: v })} onClear={() => look.set({ color: '' })} /><div className="h-2" />{twoTone(style) ? <ColorField label="Secondary" value={color2} onChange={(v) => look.set({ color2: v })} onClear={() => look.set({ color2: '' })} /> : <p className="hint">{STYLE_INFO[style].name} uses one color. Layered, Color, Glass and Duo styles take two.</p>}</Popover></>;
}
const ORDER: StyleId[] = ['line', 'layered', 'duotone', 'color', 'soft', 'glass', '3d', 'fill', 'fill-duo', 'outline', 'outline-duo', 'pixel', 'halftone'];
export function StyleStrip() {
  const { style, animated } = look.use((s) => s), box = useRef<HTMLDivElement>(null), g = GLYPH_MAP.get('folder')!;
  const go = (d: number) => { const n = ORDER[(ORDER.indexOf(style) + d + STYLES.length) % STYLES.length]; look.set({ style: n, stroke: 0 }); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-s="${n}"]`)?.focus()); };
  return <div className="flex min-w-0 items-center gap-2"><button className={`btn h-7 px-2 text-xs ${animated ? '!bg-accent-soft text-ink [&>svg]:text-accent' : 'btn-ghost'}`} aria-pressed={animated} title="Play motion when icons appear" onClick={() => { look.set({ animated: !animated }); sound.play('animation'); }}><I n="play" size={14} />Animated</button><span className="h-4 w-px shrink-0 bg-line" /><div ref={box} role="radiogroup" aria-label="Icon style" className="flex min-w-0 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto" onKeyDown={(e) => { if (/Right|Down/.test(e.key)) { e.preventDefault(); go(1); } if (/Left|Up/.test(e.key)) { e.preventDefault(); go(-1); } }}>
    {ORDER.map((s) => <button key={s} data-s={s} role="radio" aria-checked={s === style} tabIndex={s === style ? 0 : -1} title={STYLE_INFO[s].note} className={`flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors ${s === style ? 'bg-accent-strong text-white' : 'text-[#525252] hover:bg-subtle'}`} onClick={() => { look.set({ style: s, stroke: 0 }); sound.play('click'); }}><Svg aria-hidden html={renderIcon(g, { style: s, size: 15, uid: `st-${s}`, xmlns: false })} />{STYLE_INFO[s].name}</button>)}</div></div>;
}
export { NumberBox };
