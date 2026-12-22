'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Glyph, RenderOptions } from '@gr8rstudio/core';
import { useSize } from '@/lib/client/hooks';
import { IconCard } from './icon-card';
export type Density = 'compact' | 'comfortable' | 'spacious';
const PAD: Record<Density, [number, number]> = { compact: [28, 28], comfortable: [68, 72], spacious: [112, 108] };
/** Windowed grid. Only visible rows plus three either side are in the DOM. */
export function IconGrid({ list, o, density, animated, active, selected, selecting, onOpen, onSelect, header, scrollKey }: { list: Glyph[]; o: RenderOptions; density: Density; animated: boolean; active: string; selected: string[]; selecting: boolean; onOpen: (g: Glyph) => void; onSelect: (g: Glyph, range: boolean) => void; header?: React.ReactNode; scrollKey: string }) {
  const box = useRef<HTMLDivElement>(null), { w, h } = useSize(box), [top, setTop] = useState(0), [cursor, setCursor] = useState(0), size = o.size ?? 32;
  const [px, py] = PAD[density], min = Math.max(size + px, 56), gap = density === 'compact' ? 2 : 4, inner = Math.max(0, w - 24), cols = Math.max(2, Math.floor((inner + gap) / (min + gap))), row = size + py + gap, rows = Math.ceil(list.length / cols);
  const y0 = Math.min(top, Math.max(0, rows * row - h)), from = Math.max(0, Math.floor(y0 / row) - 3), to = Math.min(rows, Math.ceil((y0 + h) / row) + 3);
  // The icon that should hold keyboard focus. Redraws can remove its button, so focus is put back whenever it is lost.
  const want = useRef(''), last = useRef(active);
  if (last.current !== active) { if (!active) want.current = last.current; last.current = active; }
  useEffect(() => { box.current?.scrollTo({ top: 0 }); setTop(0); setCursor(0); }, [scrollKey]);
  // Opening the panel changes the column count, so bring the open icon back into view.
  useEffect(() => { const at = active || want.current, i = at ? list.findIndex((g) => g.id === at) : -1, el = box.current; if (i < 0 || !el || !w) return; setCursor(i); const y = Math.floor(i / cols) * row; if (y < el.scrollTop || y + row > el.scrollTop + h) { el.scrollTop = Math.max(0, y - h / 2); setTop(el.scrollTop); } }, [active, cols]); // eslint-disable-line
  useEffect(() => { if (want.current && document.activeElement === document.body) box.current?.querySelector<HTMLElement>(`[data-icon="${want.current}"]`)?.focus({ preventScroll: true }); });
  useEffect(() => { const drop = () => { want.current = ''; }; addEventListener('pointerdown', drop); return () => removeEventListener('pointerdown', drop); }, []);
  const set = new Set(selected), raf = useRef(0), settle = useRef(0);
  const open = useCallback((g: Glyph) => onOpen(g), [onOpen]);
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : d === undefined ? -1 : cursor + d;
    if (to < 0 || to >= list.length || !(e.target as HTMLElement).dataset.icon) return;
    e.preventDefault(); setCursor(to); const y = Math.floor(to / cols) * row, el = box.current!; if (y < el.scrollTop) el.scrollTop = y; else if (y + row + 24 > el.scrollTop + h) el.scrollTop = y + row + 24 - h;
    want.current = list[to].id; setTop(el.scrollTop); const next = el.querySelector<HTMLElement>(`[data-icon="${list[to].id}"]`); if (next) next.focus({ preventScroll: true }); else (e.target as HTMLElement).blur();
  };
  const focus = (e: React.FocusEvent) => { const id = (e.target as HTMLElement).dataset.icon; if (id) want.current = id; }, blur = (e: React.FocusEvent) => { if (e.relatedTarget && !(e.relatedTarget as HTMLElement).dataset.icon) want.current = ''; };
  return <div ref={box} onFocus={focus} onBlur={blur} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3" onScroll={(e) => { const el = e.currentTarget, y = el.scrollTop; el.dataset.scrolling = ''; clearTimeout(settle.current); settle.current = window.setTimeout(() => { delete el.dataset.scrolling; }, 140); cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => setTop(y)); }}>
    {header}
    {w > 0 && <div role="list" aria-label={`${list.length} icons`} className="relative" style={{ height: rows * row }} onKeyDown={key}><div className="absolute inset-x-0 grid" style={{ transform: `translateY(${from * row}px)`, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: row - gap, gap }}>
      {list.slice(from * cols, to * cols).map((g, i) => <IconCard key={`${g.id}${animated ? 'a' : ''}`} g={g} o={o} active={active === g.id} selected={set.has(g.id)} selecting={selecting} label={density !== 'compact'} tab={from * cols + i === cursor || (cursor < from * cols && i === 0) || (cursor >= to * cols && i === 0)} animated={animated} onOpen={open} onSelect={onSelect} />)}
    </div></div>}
  </div>;
}
