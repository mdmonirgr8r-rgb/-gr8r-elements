'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { copyText } from '@/lib/export';
import { I, Switch } from '../ui';
import { read, rect, toCss, nameOf, type Box, type Info, type Sides } from './measure';

export interface InspectOptions { rulers: boolean; spacing: boolean; grid: boolean }
export const RULER = 22;
const PINK = '#e5397f', BLUE = '#3b82f6', GREEN = '#22a06b', ORANGE = '#e08a00', VIOLET = '#8b5cf6';
const mono = { fontFamily: 'var(--font-geist-mono), monospace', fontSize: 10 } as const;
const same = (a: Info | null, b: Info | null) => JSON.stringify(a) === JSON.stringify(b);
/** Draws over the preview and reads it. The component itself is never changed. */
export function Overlay({ frame, k, w, h, options, info, onInfo }: { frame: RefObject<HTMLIFrameElement | null>; k: number; w: number; h: number; options: InspectOptions; info: Info | null; onInfo: (i: Info | null) => void }) {
  const sel = useRef<Element | null>(null), over = useRef<Element | null>(null), [hover, setHover] = useState<{ box: Box; name: string } | null>(null), last = useRef<Info | null>(null), root = useRef<HTMLDivElement>(null);
  const doc = () => frame.current?.contentDocument ?? null, win = () => frame.current!.contentWindow!;
  const show = (e: Element | null) => { sel.current = e; const i = e ? read(e, win()) : null; last.current = i; onInfo(i); };
  /* The component may move or change while it is inspected, so it is read again a few times a second. */
  useEffect(() => { const t = setInterval(() => { const e = sel.current; if (e && !e.isConnected) return show(null); if (e) { const i = read(e, win()); if (!same(i, last.current)) { last.current = i; onInfo(i); } } const o = over.current; if (o?.isConnected) setHover((x) => { const b = rect(o); return x && x.box.x === b.x && x.box.y === b.y && x.box.w === b.w && x.box.h === b.h ? x : { box: b, name: nameOf(o) }; }); }, 160); return () => clearInterval(t); });
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), t = doc()?.elementFromPoint((e.clientX - r.left) / k, (e.clientY - r.top) / k) ?? null; return t && t !== doc()!.documentElement && t !== doc()!.body ? t : null; };
  const key = (e: React.KeyboardEvent) => {
    const c = sel.current; if (e.key === 'Escape') { if (c) { e.stopPropagation(); e.preventDefault(); show(null); } return; }
    if (!e.key.startsWith('Arrow') && e.key !== 'Enter') return; e.preventDefault();
    if (!c) return show(doc()?.querySelector('[data-ready] > div') ?? null);
    const next = { ArrowUp: c.parentElement?.closest('[data-ready]') && !c.hasAttribute('data-ready') ? c.parentElement : null, ArrowDown: c.firstElementChild, Enter: c.firstElementChild, ArrowRight: c.nextElementSibling, ArrowLeft: c.previousElementSibling }[e.key]; if (next) show(next);
  };
  const s = (n: number) => n * k, B = info?.box, H = hover && hover.box, bands = (b: Box, x: Sides, out: boolean, c: string) => { const o = out ? 1 : 0, list: [Box, number][] = [[{ x: b.x, y: b.y - o * x.t, w: b.w, h: x.t }, x.t], [{ x: b.x, y: b.y + b.h - (1 - o) * x.b, w: b.w, h: x.b }, x.b], [{ x: b.x - o * x.l, y: b.y + (out ? 0 : x.t), w: x.l, h: b.h - (out ? 0 : x.t + x.b) }, x.l], [{ x: b.x + b.w - (1 - o) * x.r, y: b.y + (out ? 0 : x.t), w: x.r, h: b.h - (out ? 0 : x.t + x.b) }, x.r]]; return list.filter(([r, v]) => v > 0 && r.w > 0 && r.h > 0).map(([r, v], i) => <Band key={c + i} b={r} v={v} c={c} s={s} />); };
  /* Distance between the chosen element and the one under the pointer. */
  const gap = B && H && !(H.x === B.x && H.y === B.y && H.w === B.w) ? [H.x >= B.x + B.w ? { x: B.x + B.w, w: H.x - B.x - B.w, y: Math.max(B.y, H.y) + Math.min(B.h, H.h) / 2, h: 0 } : H.x + H.w <= B.x ? { x: H.x + H.w, w: B.x - H.x - H.w, y: Math.max(B.y, H.y) + Math.min(B.h, H.h) / 2, h: 0 } : null, H.y >= B.y + B.h ? { y: B.y + B.h, h: H.y - B.y - B.h, x: Math.max(B.x, H.x) + Math.min(B.w, H.w) / 2, w: 0 } : H.y + H.h <= B.y ? { y: H.y + H.h, h: B.y - H.y - H.h, x: Math.max(B.x, H.x) + Math.min(B.w, H.w) / 2, w: 0 } : null].filter((x) => x && x.w + x.h > 0.5) as Box[] : [];
  const tag = info && `${info.name}  ${+info.box.w.toFixed(1)} × ${+info.box.h.toFixed(1)}`, above = B ? s(B.y) > 28 : true;
  return (
    <div ref={root} tabIndex={0} role="application" aria-label="Inspect. Click a part of the component, or use the arrow keys: up to its parent, down into it, left and right beside it. Escape clears." onKeyDown={key} onPointerMove={(e) => { const t = at(e); over.current = t; setHover(t ? { box: rect(t), name: nameOf(t) } : null); }} onPointerLeave={() => { over.current = null; setHover(null); }} onPointerDown={(e) => { e.preventDefault(); root.current?.focus({ preventScroll: true }); show(at(e)); }} onWheel={(e) => win().scrollBy(0, e.deltaY)} className="absolute inset-0 cursor-crosshair touch-none outline-none">
      <svg width={w * k} height={h * k} className="block" style={mono}>
        {options.grid && <><defs><pattern id="ins-grid" width={s(8)} height={s(8)} patternUnits="userSpaceOnUse"><path d={`M${s(8)} 0H0V${s(8)}`} fill="none" stroke={BLUE} strokeOpacity=".16" strokeWidth="1" /></pattern></defs><rect width="100%" height="100%" fill="url(#ins-grid)" /></>}
        {hover && H && <rect x={s(H.x)} y={s(H.y)} width={s(H.w)} height={s(H.h)} fill={BLUE} fillOpacity=".06" stroke={BLUE} strokeWidth="1" strokeDasharray="4 3" />}
        {info && B && <>{options.spacing && <>{bands(B, info.margin, true, ORANGE)}{bands(B, info.padding, false, GREEN)}{info.gaps.map((g, i) => <Band key={`g${i}`} b={g} v={Math.min(g.w, g.h) === g.w || g.w < g.h ? g.w : g.h} c={VIOLET} s={s} />)}</>}
          <path d={`M${s(B.x)} 0V${h * k}M${s(B.x + B.w)} 0V${h * k}M0 ${s(B.y)}H${w * k}M0 ${s(B.y + B.h)}H${w * k}`} stroke={PINK} strokeOpacity=".55" strokeWidth="1" shapeRendering="crispEdges" /><rect x={s(B.x)} y={s(B.y)} width={s(B.w)} height={s(B.h)} fill={BLUE} fillOpacity=".08" stroke={BLUE} strokeWidth="1.5" />{gap.map((g, i) => <g key={i}><path d={`M${s(g.x)} ${s(g.y)}h${s(g.w)}v${s(g.h)}`} stroke={PINK} strokeWidth="1.5" fill="none" /><Label x={s(g.x + g.w / 2)} y={s(g.y + g.h / 2)} t={`${+(g.w + g.h).toFixed(1)}`} c={PINK} /></g>)}</>}
      </svg>
      {tag && B && <span className="pointer-events-none absolute max-w-[90%] truncate rounded-md bg-[#101010] px-2 py-1 text-[11px] whitespace-nowrap text-white" style={{ left: Math.max(4, Math.min(w * k - 200, s(B.x + B.w / 2) - 90)), top: above ? s(B.y) - 26 : Math.min(h * k - 26, s(B.y + B.h) + 6) }}>{tag}</span>}
      {!info && hover && H && <span className="pointer-events-none absolute truncate rounded-md bg-[#101010] px-2 py-1 text-[11px] whitespace-nowrap text-white" style={{ left: Math.max(4, s(H.x)), top: s(H.y) > 28 ? s(H.y) - 26 : s(H.y + H.h) + 4 }}>{hover.name}</span>}
    </div>
  );
}
function Label({ x, y, t, c }: { x: number; y: number; t: string; c: string }) { const w = t.length * 6.2 + 6; return <g><rect x={x - w / 2} y={y - 7} width={w} height="14" rx="3" fill={c} /><text x={x} y={y + 3.5} textAnchor="middle" fill="#fff">{t}</text></g>; }
function Band({ b, v, c, s }: { b: Box; v: number; c: string; s: (n: number) => number }) { const small = Math.min(s(b.w), s(b.h)) < 9; return <g><rect x={s(b.x)} y={s(b.y)} width={s(b.w)} height={s(b.h)} fill={c} fillOpacity=".3" />{small ? <text x={s(b.x + b.w / 2)} y={s(b.y + b.h / 2) + 3.5} textAnchor="middle" fill={c} stroke="var(--g-bg)" strokeWidth="3" paintOrder="stroke">{+v.toFixed(1)}</text> : <Label x={s(b.x + b.w / 2)} y={s(b.y + b.h / 2)} t={`${+v.toFixed(1)}`} c={c} />}</g>; }
/** Pixel rulers along the top and the left. The part that the chosen element covers is marked. */
export function Rulers({ w, h, k, box }: { w: number; h: number; k: number; box?: Box }) {
  const step = k > 0.75 ? 32 : k > 0.45 ? 64 : 128, ticks = (n: number) => Array.from({ length: Math.floor(n / (step / 4)) + 1 }, (_, i) => i * (step / 4)), css = { ...mono, fontSize: 9 };
  return <>
    <svg aria-hidden className="absolute" style={{ left: RULER, top: 0, ...css }} width={w * k} height={RULER}>{box && <rect x={box.x * k} width={box.w * k} height={RULER} fill={PINK} fillOpacity=".18" />}{ticks(w).map((t) => <g key={t}><path d={`M${t * k + 0.5} ${RULER}v${t % step ? -4 : -7}`} stroke="var(--g-faint)" />{t % step === 0 && t * k < w * k - 18 && <text x={t * k + 3} y="10" fill={box && t >= box.x && t <= box.x + box.w ? PINK : 'var(--g-faint)'}>{t}</text>}</g>)}</svg>
    <svg aria-hidden className="absolute" style={{ left: 0, top: RULER, ...css }} width={RULER} height={h * k}>{box && <rect y={box.y * k} height={box.h * k} width={RULER} fill={PINK} fillOpacity=".18" />}{ticks(h).map((t) => <g key={t}><path d={`M${RULER} ${t * k + 0.5}h${t % step ? -4 : -7}`} stroke="var(--g-faint)" />{t % step === 0 && t > 0 && <text transform={`translate(9 ${t * k - 3}) rotate(-90)`} fill={box && t >= box.y && t <= box.y + box.h ? PINK : 'var(--g-faint)'}>{t}</text>}</g>)}</svg>
  </>;
}
/** The values of the chosen element. A click on a line copies it. */
export function Properties({ info, options, onOptions }: { info: Info | null; options: InspectOptions; onOptions: (o: InspectOptions) => void }) {
  return (
    <div className="flex h-full flex-col text-xs">
      <div className="grid gap-1.5 border-b border-line p-3">{([['rulers', 'Rulers'], ['spacing', 'Spacing'], ['grid', '8 px grid']] as const).map(([k, l]) => <Switch key={k} label={l} checked={options[k]} onChange={(v) => onOptions({ ...options, [k]: v })} />)}</div>
      {!info ? <div className="grid gap-1.5 p-4 text-muted"><p className="font-medium text-ink">Nothing chosen</p><p>Click any part of the component. Point at a second part to see the distance.</p><p>With the keyboard: arrows move, Escape clears.</p></div> : <>
        <div className="flex items-center gap-1 border-b border-line px-3 py-2"><p className="min-w-0 flex-1 truncate font-medium" title={info.name}>{info.name}</p><button className="btn btn-ghost btn-sm !h-7" onClick={() => copyText(toCss(info), 'CSS copied')}><I n="copy" size={13} />CSS</button><button className="btn btn-ghost btn-sm !h-7" onClick={() => copyText(`${info.name}: ${+info.box.w.toFixed(2)} × ${+info.box.h.toFixed(2)} px at ${Math.round(info.box.x)}, ${Math.round(info.box.y)}`, 'Measurements copied')}><I n="copy" size={13} />Size</button></div>
        <div className="min-h-0 flex-1 overflow-y-auto pb-3" tabIndex={0} role="group" aria-label="Properties of the chosen element">{info.groups.map((g) => <section key={g.title} aria-label={g.title} className="border-b border-line px-1.5 py-2 last:border-0"><h3 className="px-1.5 pb-1 text-2xs font-medium text-muted">{g.title}</h3>{g.rows.map((r, i) => <button key={r.name + i} title={r.css ? `Copy ${r.css}` : `Copy ${r.name}`} onClick={() => copyText(r.css ? `${r.css}: ${r.value};` : r.value, `${r.name} copied`)} className="flex w-full items-start gap-3 rounded px-1.5 py-[3px] text-left hover:bg-subtle"><span className="w-[84px] shrink-0 text-muted">{r.name}</span><span className="flex min-w-0 flex-1 items-center gap-1.5 font-mono text-2xs break-all">{r.swatch && <span aria-hidden className="size-3 shrink-0 rounded-[3px] border border-line-strong" style={{ background: r.swatch }} />}<span className="line-clamp-3">{r.value}</span></span></button>)}</section>)}</div></>}
    </div>
  );
}
