'use client';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, GLYPH_MAP, GLYPHS, searchByShape, searchGlyphs, STYLES, type Glyph, type StyleId } from '@lumora/core';
import { look, lookOptions, visited } from '@/lib/client/app';
import { useMedia } from '@/lib/client/hooks';
import { selection, toggleSelect } from '@/lib/client/selection';
import { sound } from '@/lib/audio/manager';
import { Empty, I } from '../ui';
import { IconGrid } from './icon-grid';
import { QuickPanel } from './quick-panel';
import { SelectionBar } from './selection-bar';
import { Toolbar } from './toolbar';
const count = (c: string) => GLYPHS.filter((g) => !c || g.category === c).length, COUNTS = new Map(['', ...CATEGORIES].map((c) => [c, count(c)]));
export function IconBrowser({ initial }: { initial: { q: string; category: string; style: string; icon: string } }) {
  const [q, setQ] = useState(initial.q), [cat, setCat] = useState(CATEGORIES.includes(initial.category as never) ? initial.category : ''), [shape, setShape] = useState<[number, number][][] | null>(null), [open, setOpen] = useState<Glyph | null>(GLYPH_MAP.get(initial.icon) ?? null);
  const l = look.use((s) => s), o = useMemo(() => lookOptions(l), [l]), sel = selection.use((s) => s.ids), selecting = selection.use((s) => s.on), dq = useDeferredValue(q), wide = useMedia('(min-width:1280px)'), sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (STYLES.includes(initial.style as StyleId)) look.set({ style: initial.style as StyleId }); }, [initial.style]);
  const list = useMemo(() => { const base = shape ? searchByShape(GLYPHS, shape) : dq.trim() ? searchGlyphs(GLYPHS, dq) : GLYPHS; return cat ? base.filter((g) => g.category === cat) : base; }, [dq, cat, shape]);
  useEffect(() => { const p = new URLSearchParams(); if (q) p.set('q', q); if (cat) p.set('category', cat); const t = setTimeout(() => history.replaceState(history.state, '', `/icons${p.size ? `?${p}` : ''}`), 250); return () => clearTimeout(t); }, [q, cat]);
  const pick = useCallback((g: Glyph) => { setOpen(g); visited(g); }, []), ids = useMemo(() => list.map((g) => g.id), [list]), select = useCallback((g: Glyph, range: boolean) => toggleSelect(g.id, range ? ids : undefined), [ids]);
  const back = useRef('');
  const close = () => { back.current = open?.id ?? ''; setOpen(null); };
  // Closing widens the grid and may reflow the row away, so focus follows once the icon is drawn again.
  useEffect(() => { const id = back.current; if (open || !id) return; back.current = ''; let n = 0, f = 0; const go = () => { const el = document.querySelector<HTMLElement>(`[data-icon="${id}"]`); if (el) el.focus(); else if (n++ < 30) f = requestAnimationFrame(go); }; f = requestAnimationFrame(() => { f = requestAnimationFrame(go); }); return () => cancelAnimationFrame(f); }, [open]);
  useEffect(() => { const d = sheet.current; if (!d) return; if (open && !wide && !d.open) d.showModal(); if ((!open || wide) && d.open) d.close(); }, [open, wide]);
  const choose = (c: string) => { setCat(c); sound.play('click'); };
  return <div className="flex h-dvh min-h-0 flex-col"><h1 className="sr-only">Icon library</h1><Toolbar q={q} setQ={(v) => { setQ(v); setShape(null); }} onShape={(s) => { setShape(s); if (s) setQ(''); }} shaped={!!shape} />
    <div className="flex min-h-0 flex-1"><nav aria-label="Categories" className="hidden w-[188px] shrink-0 overflow-y-auto border-r border-line p-2 md:block">{['', ...CATEGORIES].map((c) => <button key={c} aria-current={cat === c ? 'true' : undefined} onClick={() => choose(c)} className={`flex h-7 w-full items-center justify-between rounded-md px-2 text-left text-xs ${cat === c ? 'bg-subtle font-medium' : 'text-[#525252] hover:bg-raised'}`}><span className="truncate">{c || 'All icons'}</span><span className="text-2xs font-normal text-muted tabular-nums">{COUNTS.get(c)}</span></button>)}</nav>
      <section aria-label="Icons" className="flex min-w-0 flex-1 flex-col"><div className="flex h-9 shrink-0 items-center justify-between gap-2 px-4 text-xs text-muted"><p role="status">{shape ? `${list.length} closest to your sketch` : `${list.length.toLocaleString('en')} ${cat ? cat.toLowerCase() + ' ' : ''}icons${dq ? ` for “${dq}”` : `, ${(list.length * STYLES.length).toLocaleString('en')} assets in ${STYLES.length} styles`}`}</p><select aria-label="Category" className="field !h-7 !w-auto text-xs md:hidden" value={cat} onChange={(e) => choose(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        {list.length ? <IconGrid list={list} o={o} density={l.density} animated={l.animated} active={open?.id ?? ''} selected={sel} selecting={selecting} onOpen={pick} onSelect={select} scrollKey={`${dq}|${cat}|${!!shape}`} /> : <div className="p-4"><Empty icon="search" title={`Nothing matches “${dq || 'your sketch'}”`}>Try a simpler word, or a meaning such as “money” or “warning”.<div className="mt-4 flex justify-center gap-2"><button className="btn btn-line btn-sm" onClick={() => { setQ(''); setCat(''); setShape(null); }}><I n="refresh" />Show all icons</button></div></Empty></div>}
        <SelectionBar o={o} visible={ids} /></section>
      {open && wide && <aside aria-label="Icon details" className="w-[304px] shrink-0 border-l border-line"><QuickPanel g={open} onClose={close} onPick={pick} /></aside>}</div>
    <dialog ref={sheet} aria-label="Icon details" onClose={() => { if (!wide) setOpen(null); }} onClick={(e) => e.target === sheet.current && close()} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(340px,100vw)] max-w-none bg-canvas p-0 text-ink shadow-pop">{open && !wide && <QuickPanel g={open} onClose={close} onPick={pick} />}</dialog></div>;
}
