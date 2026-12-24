'use client';
import { useRef, useState } from 'react';
import { sound } from '@/lib/audio/manager';
import { I, Popover } from '../ui';
type Pt = [number, number];
/** Sketch search. Strokes are captured on a 24 unit canvas and matched against icon silhouettes. */
export function ShapeSearch({ onSearch, active }: { onSearch: (s: Pt[][] | null) => void; active: boolean }) {
  return <Popover label="Search by drawing a shape" title="Draw to search" width={248} align="left" triggerClass={`btn btn-ghost btn-icon absolute top-0 right-0.5 !h-8 ${active ? 'text-accent' : 'text-muted'}`} trigger={<I n="signature" />} className="!absolute inset-y-0 right-0">{() => <Pad onSearch={onSearch} />}</Popover>;
}
function Pad({ onSearch }: { onSearch: (s: Pt[][] | null) => void }) {
  const [s, setS] = useState<Pt[][]>([]), on = useRef(false), live = useRef<Pt[][]>([]);
  const at = (e: React.PointerEvent): Pt => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 24, ((e.clientY - r.top) / r.height) * 24]; };
  const put = (v: Pt[][]) => { live.current = v; setS(v); };
  return <><p className="mb-2 text-xs text-muted">Draw a rough shape. Results update when you lift.</p>
    <svg viewBox="0 0 24 24" role="img" aria-label="Drawing area" className="dots aspect-square w-full cursor-crosshair touch-none rounded-md border border-line bg-canvas" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); on.current = true; put([...live.current, [at(e)]]); }} onPointerMove={(e) => { if (!on.current) return; const p = at(e), a = live.current, l = a[a.length - 1], q = l[l.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .35) put([...a.slice(0, -1), [...l, p]]); }} onPointerUp={() => { on.current = false; if (live.current.some((x) => x.length > 3)) { onSearch(live.current); sound.play('select'); } }}>{s.map((l, i) => <polyline key={i} points={l.map((p) => p.join()).join(' ')} fill="none" stroke="#fe370b" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />)}</svg>
    <div className="mt-2 flex items-center justify-between"><span className="hint">Prefer typing? Try “round” or “triangle”.</span><button className="btn btn-line btn-sm" disabled={!s.length} onClick={() => { put([]); onSearch(null); }}>Clear</button></div></>;
}
