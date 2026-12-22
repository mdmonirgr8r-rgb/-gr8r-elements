'use client';
import { memo, useEffect, useRef, useState } from 'react';
import { MOTION_MAP, renderIcon, STYLE_INFO, type Glyph, type RenderOptions, type StyleId } from '@lumora/core';
import { sound } from '@/lib/audio/manager';
import { toggleFavorite, useFavorite } from '@/lib/client/app';
import { copyIcon } from '@/lib/export';
import { I, Svg } from '../ui';
export const hoverSound = (g: Glyph, style: StyleId, animated = false) => (g.sound !== 'style' ? g.sound : animated ? 'motion-swish' : STYLE_INFO[style].sound);
/** Icon artwork that plays its assigned motion when `play` changes, then returns to the static drawing. */
export function LiveIcon({ g, o, uid, hot, onDone }: { g: Glyph; o: RenderOptions; uid: string; hot: number; onDone?: () => void }) {
  const [run, setRun] = useState(false), mo = MOTION_MAP.get(g.anim)!;
  useEffect(() => { if (!hot) return; setRun(true); const t = setTimeout(() => { setRun(false); onDone?.(); }, mo.duration + mo.delay + 60); return () => clearTimeout(t); }, [hot]); // eslint-disable-line
  return <Svg key={run ? `r${hot}` : 's'} html={renderIcon(g, { ...o, uid, xmlns: false, motion: run ? { ...mo, loop: false } : null, trigger: 'load' })} />;
}
export const IconCard = memo(function IconCard({ g, o, active, selected, selecting, label, tab, animated, onOpen, onSelect }: { g: Glyph; o: RenderOptions; active: boolean; selected: boolean; selecting: boolean; label: boolean; tab: boolean; animated: boolean; onOpen: (g: Glyph) => void; onSelect: (g: Glyph, range: boolean) => void }) {
  const [hot, setHot] = useState(animated ? 1 : 0), fav = useFavorite({ kind: 'icon', id: g.id }), busy = useRef(false);
  const enter = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; if (!busy.current) { busy.current = true; setHot((v) => v + 1); } sound.hover(hoverSound(g, o.style ?? 'line', animated)); };
  const act = 'grid h-6 w-6 place-items-center rounded-[5px] text-muted hover:bg-white hover:text-ink hover:shadow-chip';
  return <div role="listitem" className={`group relative flex min-w-0 flex-col items-center justify-center rounded-lg border transition-colors ${selected ? 'border-accent bg-accent-soft' : active ? 'border-line-strong bg-raised' : 'border-transparent hover:border-line hover:bg-raised'}`} onPointerEnter={enter} onPointerLeave={() => sound.leave()}>
    <button data-icon={g.id} tabIndex={tab ? 0 : -1} aria-label={selecting ? `${selected ? 'Deselect' : 'Select'} ${g.name}` : g.name} aria-pressed={selecting ? selected : active} className="absolute inset-0 rounded-lg" onClick={(e) => (selecting || e.shiftKey ? onSelect(g, e.shiftKey) : (sound.play('click'), onOpen(g)))} />
    <span className="pointer-events-none"><LiveIcon g={g} o={o} uid={`g-${g.id}`} hot={hot} onDone={() => { busy.current = false; }} /></span>
    {label && <span className="pointer-events-none absolute inset-x-1.5 bottom-2 truncate text-center text-2xs text-muted group-hover:opacity-0">{g.name}</span>}
    <span className={`absolute top-1.5 left-1.5 ${selected || selecting ? '' : 'opacity-0 group-hover:opacity-100'}`}><button tabIndex={-1} aria-hidden className={`grid h-6 w-6 place-items-center`} onClick={(e) => onSelect(g, e.shiftKey)} title="Select"><span className={`grid h-4 w-4 place-items-center rounded-[4px] border ${selected ? 'border-accent bg-accent text-white' : 'border-[#8f8f8f] bg-white'}`}>{selected && <I n="check" size={12} stroke={2.6} />}</span></button></span>
    {fav && <span className="pointer-events-none absolute top-2.5 right-2.5 text-[#e0412f] group-hover:opacity-0"><I n="heart" size={12} style="fill" /></span>}
    <span className="absolute right-1.5 bottom-1.5 flex opacity-0 group-hover:opacity-100 max-lg:hidden"><button tabIndex={-1} aria-hidden title={fav ? 'Remove from saved' : 'Save'} className={`${act} ${fav ? '!text-[#e0412f]' : ''}`} onClick={() => toggleFavorite({ kind: 'icon', id: g.id })}><I n="heart" size={14} style={fav ? 'fill' : 'line'} /></button><button tabIndex={-1} aria-hidden title="Copy SVG" className={act} onClick={() => copyIcon(g, 'svg', o)}><I n="copy" size={14} /></button></span>
  </div>;
});
