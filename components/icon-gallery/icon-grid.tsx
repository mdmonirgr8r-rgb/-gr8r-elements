'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Glyph, RenderOptions } from '@lumora/core';
import { useSize } from '@/lib/client/hooks';
import { IconCard } from './icon-card';
export type Density = 'compact' | 'comfortable' | 'spacious';
const PAD: Record<Density, [number, number]> = { compact: [28, 28], comfortable: [68, 72], spacious: [112, 108] };
/** Windowed grid. Only visible rows plus three either side are in the DOM. */
export function IconGrid({ list, o, density, animated, active, selected, selecting, onOpen, onSelect, header, scrollKey }: { list: Glyph[]; o: RenderOptions; density: Density; animated: boolean; active: string; selected: string[]; selecting: boolean; onOpen: (g: Glyph) => void; onSelect: (g: Glyph, range: boolean) => void; header?: React.ReactNode; scrollKey: string }) {
  const box = useRef<HTMLDivElement>(null), { w, h } = useSize(box), [top, setTop] = useState(0), [cursor, setCursor] = useState(0), size = o.size ?? 32;
  const [px, py] = PAD[density], min = Math.max(size + px, 56), gap = density === 'compact' ? 2 : 4, inner = Math.max(0, w - 24), cols = Math.max(2, Math.floor((inner + gap) / (min + gap))), row = size + py + gap, rows = Math.ceil(list.length / cols);
  const from = Math.max(0, Math.floor(top / row) - 3), to = Math.min(rows, Math.ceil((top + h) / row) + 3);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); setTop(0); setCursor(0); }, [scrollKey]);
  // Opening the panel changes the column count, so bring the open icon back into view.
  useEffect(() => { const i = active ? list.findIndex((g) => g.id === active) : -1, el = box.current; if (i < 0 || !el || !w) return; setCursor(i); const y = Math.floor(i / cols) * row; if (y < el.scrollTop || y + row > el.scrollTop + h) { el.scrollTop = Math.max(0, y - h / 2); setTop(el.scrollTop); } }, [active, cols]); // eslint-disable-line
  const set = new Set(selected), raf = useRef(0);
  const open = useCallback((g: Glyph) => onOpen(g), [onOpen]);
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : d === undefined ? -1 : cursor + d;
    if (to < 0 || to >= list.length || !(e.target as HTMLElement).dataset.icon) return;
    e.preventDefault(); setCursor(to); const y = Math.floor(to / cols) * row, el = box.current!; if (y < el.scrollTop) el.scrollTop = y; else if (y + row + 24 > el.scrollTop + h) el.scrollTop = y + row + 24 - h;
    setTop(el.scrollTop); requestAnimationFrame(() => requestAnimationFrame(() => el.querySelector<HTMLElement>(`[data-icon="${list[to].id}"]`)?.focus({ preventScroll: true })));
  };
  return <div ref={box} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3" onScroll={(e) => { const y = e.currentTarget.scrollTop; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => setTop(y)); }}>
    {header}
    {w > 0 && <div role="list" aria-label={`${list.length} icons`} className="relative" style={{ height: rows * row }} onKeyDown={key}><div className="absolute inset-x-0 grid" style={{ transform: `translateY(${from * row}px)`, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: row - gap, gap }}>
      {list.slice(from * cols, to * cols).map((g, i) => <IconCard key={`${g.id}${animated ? 'a' : ''}`} g={g} o={o} active={active === g.id} selected={set.has(g.id)} selecting={selecting} label={density !== 'compact'} tab={from * cols + i === cursor || (cursor < from * cols && i === 0) || (cursor >= to * cols && i === 0)} animated={animated} onOpen={open} onSelect={onSelect} />)}
    </div></div>}
  </div>;
}
