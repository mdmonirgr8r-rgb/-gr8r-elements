'use client';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ambient, motionOf, renderIcon, soundOf, type Glyph, type RenderOptions } from '@gr8rstudio/core';
import { sound } from '@/lib/audio/manager';
import { toggleFavorite, useFavorite } from '@/lib/client/app';
import { useArt } from '@/lib/client/art';
import { copyIcon } from '@/lib/export';
import { I, Svg } from '../ui';
/** One observer for the whole grid. Icons outside the viewport are paused, not merely hidden. */
const seen = new WeakMap<Element, (on: boolean) => void>(); let eye: IntersectionObserver | null = null;
const watch = (el: Element, f: (on: boolean) => void) => { eye ??= new IntersectionObserver((l) => l.forEach((x) => seen.get(x.target)?.(x.isIntersecting))); seen.set(el, f); eye.observe(el); return () => { eye?.unobserve(el); seen.delete(el); }; };
/** Artwork that plays its own motion once when `hot` changes, or keeps moving while `loop` is on. At rest it is the plain drawing. A motion that has begun always finishes, however often it is asked for again. */
export function LiveIcon({ g, o, uid, hot, loop = false, lazy = false, onStart, onDone }: { g: Glyph; o: RenderOptions; uid: string; hot: number; loop?: boolean; lazy?: boolean; onStart?: () => void; onDone?: () => void }) {
  const [run, setRun] = useState(false), timer = useRef(0), cycle = useMemo(() => (loop ? ambient(motionOf(g)) : null), [loop, g]), delay = loop ? (g.id.charCodeAt(0) * 37 + g.id.length * 211) % 1400 : 0;
  useEffect(() => { if (!hot || cycle || timer.current) return; const mo = motionOf(g); setRun(true); onStart?.(); timer.current = window.setTimeout(() => { timer.current = 0; setRun(false); onDone?.(); }, mo.duration + mo.delay + 60); }, [hot, cycle]); // eslint-disable-line
  useEffect(() => () => { clearTimeout(timer.current); timer.current = 0; setRun(false); onDone?.(); }, [g.id]); // eslint-disable-line
  const on = run && !cycle, still = useArt(g, cycle ? { ...o, motion: { ...cycle, delay }, trigger: 'loop' } : o, uid, lazy), moving = useMemo(() => (on ? renderIcon(g, { ...o, uid, xmlns: false, motion: { ...motionOf(g), loop: false }, trigger: 'load' }) : ''), [g, o, uid, on]);
  return <Svg key={cycle ? 'l' : on ? 'r' : 's'} html={on ? moving : still} style={{ minWidth: o.size, minHeight: o.size }} />;
}
/** Plays an icon and, on a click, its sound. The two share one clock, so the sound lands when the drawing does. */
export function usePlay(g: Glyph) {
  const [hot, setHot] = useState(0), began = useRef(0), play = useCallback(() => setHot((n) => n + 1), []);
  const tap = useCallback((aloud?: 'aloud') => { const now = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; setHot((n) => n + 1); return sound[aloud ? 'preview' : 'tap'](soundOf(g), calm ? undefined : motionOf(g), began.current || now); }, [g]);
  return { hot, play, tap, onStart: useCallback(() => { began.current = performance.now(); }, []), onDone: useCallback(() => { began.current = 0; }, []) };
}
export const IconCard = memo(function IconCard({ g, o, active, selected, selecting, label, tab, animated, onOpen, onSelect }: { g: Glyph; o: RenderOptions; active: boolean; selected: boolean; selecting: boolean; label: boolean; tab: boolean; animated: boolean; onOpen: (g: Glyph) => void; onSelect: (g: Glyph, range: boolean) => void }) {
  const { hot, play, tap, onStart, onDone } = usePlay(g), [near, setNear] = useState(false), fav = useFavorite({ kind: 'icon', id: g.id }), box = useRef<HTMLDivElement>(null);
  // Pointer, keyboard focus and tap play the motion once. With Animated on, moving icons run while they are visible.
  useEffect(() => { if (!animated) { setNear(false); return; } return watch(box.current!, (v) => { setNear(v); if (v) play(); }); }, [animated, play]);
  const enter = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; play(); sound.hover(soundOf(g)); };
  const act = 'grid h-6 w-6 place-items-center rounded-[5px] text-muted hover:bg-canvas hover:text-ink hover:shadow-chip';
  return <div ref={box} role="listitem" data-still={animated && !near ? '' : undefined} className={`group relative flex min-w-0 flex-col items-center justify-center rounded-lg border transition-colors ${selected ? 'border-accent bg-accent-soft' : active ? 'border-line-strong bg-raised' : 'border-transparent hover:border-line hover:bg-raised'}`} onPointerEnter={enter} onPointerLeave={() => sound.leave()}>
    <button data-icon={g.id} tabIndex={tab ? 0 : -1} aria-label={selecting ? `${selected ? 'Deselect' : 'Select'} ${g.name}` : g.name} aria-pressed={selecting ? selected : active} className="absolute inset-0 rounded-lg" onClick={(e) => (selecting || e.shiftKey ? onSelect(g, e.shiftKey) : (tap(), onOpen(g)))} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) play(); }} onPointerDown={() => sound.ready(soundOf(g))} />
    <span className="pointer-events-none"><LiveIcon g={g} o={o} uid={`g-${g.id}`} hot={hot} loop={animated} lazy onStart={onStart} onDone={onDone} /></span>
    {label && <span className="pointer-events-none absolute inset-x-1.5 bottom-2 truncate text-center text-2xs text-muted group-hover:opacity-0">{g.name}</span>}
    <span className={`absolute top-1.5 left-1.5 ${selected || selecting ? '' : 'opacity-0 group-hover:opacity-100'}`}><button tabIndex={-1} aria-hidden className={`grid h-6 w-6 place-items-center`} onClick={(e) => onSelect(g, e.shiftKey)} title="Select"><span className={`grid h-4 w-4 place-items-center rounded-[4px] border ${selected ? 'border-accent bg-accent-strong text-white' : 'border-[#8f8f8f] bg-canvas'}`}>{selected && <I n="check" size={12} stroke={2.6} />}</span></button></span>
    {fav && <span className="pointer-events-none absolute top-2.5 right-2.5 text-[#e0412f] group-hover:opacity-0"><I n="heart" size={12} style="fill" /></span>}
    <span className="absolute right-1.5 bottom-1.5 flex opacity-0 group-hover:opacity-100 max-lg:hidden"><button tabIndex={-1} aria-hidden title={fav ? 'Remove from saved' : 'Save'} className={`${act} ${fav ? '!text-[#e0412f]' : ''}`} onClick={() => toggleFavorite({ kind: 'icon', id: g.id })}><I n="heart" size={14} style={fav ? 'fill' : 'line'} /></button><button tabIndex={-1} aria-hidden title="Copy SVG" className={act} onClick={() => copyIcon(g, 'svg', o)}><I n="copy" size={14} /></button></span>
  </div>;
});
