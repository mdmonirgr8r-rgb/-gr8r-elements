'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDark, view } from '@/lib/client/theme';
import { useDemo } from '@/site/load-demo';
import { Framed, Ground, Live } from '@/site/stage';

/** The plain color behind a component, until its own ground is there. */
export const ground = 'bg-g-canvas';
const LEAST = 0.6;
/** These wait behind a button. In a card they are shown open, in a window of their own, because they are drawn over the whole page. */
const OPENS = new Set(['select', 'combobox', 'dropdown', 'dialog', 'popover', 'tooltip', 'menu', 'command-menu', 'command-palette', 'bottom-sheet', 'mobile-dialog', 'drawer', 'date-picker', 'date-range-picker', 'filter-menu', 'hover-card', 'profile-menu', 'action-confirmation', 'toast', 'mobile-navigation']);
const NARROW = new Set(['bottom-sheet', 'mobile-dialog', 'mobile-navigation']);
function OpenPreview({ id, roomy }: { id: string; roomy: boolean }) {
  const box = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null), dark = useDark(), look = view.use((s) => s.look), backdrop = view.use((s) => s.backdrop), glow = view.use((s) => s.glow), [size, setSize] = useState({ w: 0, h: 0 }), first = useRef(`?open=1&theme=${dark ? 'dark' : 'light'}&style=${look}&ground=${view.get().backdrop}${view.get().glow ? '&glow=1' : ''}`);
  useLayoutEffect(() => { const b = box.current; if (!b) return; const f = () => setSize({ w: b.clientWidth, h: b.clientHeight }); f(); const o = new ResizeObserver(f); o.observe(b); return () => o.disconnect(); }, []);
  const send = () => frame.current?.contentWindow?.postMessage({ type: 'gr8r-set', theme: dark ? 'dark' : 'light', look, ground: backdrop, glow }, location.origin); useEffect(send, [dark, look, backdrop, glow]);
  const phone = NARROW.has(id), k = phone ? (size.h - 24) / 640 : roomy ? 1 : id.startsWith('date-') ? 0.5 : 0.78, w = phone ? 390 : size.w / k, h = phone ? 640 : size.h / k;
  return <div ref={box} className="absolute inset-0 overflow-clip">{size.w > 0 && <iframe ref={frame} inert tabIndex={-1} title="Live preview" src={`/preview/${id}${first.current}`} onLoad={() => setTimeout(send, 200)} className={`pointer-events-none absolute origin-top-left ${phone ? 'rounded-t-[28px] border border-b-0 border-line-strong' : ''}`} style={{ width: w, height: h, transform: `scale(${k})`, left: phone ? (size.w - w * k) / 2 : 0, top: phone ? 24 : 0 }} />}</div>;
}
/** The working component, as large as it can be and whole. It is laid out a little wider than the card and shown smaller, so it keeps its real proportions. Below 60 percent it would no longer be readable: then it starts at the top and fades out. */
function Fit({ id, module, roomy, step = 0, small, onStates }: { id: string; module: string; roomy: boolean; /** Which of its states is shown, counted on without end. */ step?: number; /** A very small picture, for a strip of states. */ small?: boolean; onStates?: (names: string[]) => void }) {
  const { demo, failed, retry } = useDemo(id, module), look = view.use((s) => s.look), box = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), [fit, setFit] = useState({ w: 0, k: 1, over: false, ok: false }), least = useRef(1), size = useRef(''), names = demo ? ['Default', ...Object.keys(demo.states)] : [], state = names.length ? names[((step % names.length) + names.length) % names.length] : 'Default';
  useEffect(() => { if (demo) onStates?.(['Default', ...Object.keys(demo.states)]); }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const b = box.current, e = body.current; if (!b || !e || !demo) return;
    const measure = () => {
      const W = b.clientWidth, H = b.parentElement!.clientHeight - (small ? 20 : 48); if (!W || !H) return;
      const want = demo.width ?? 0, w = want ? Math.max(W, Math.min(want, small ? want : W / (roomy ? 0.92 : demo.card ? demo.card : want >= 860 ? 0.54 : want >= 760 ? 0.64 : want >= 460 ? 0.76 : 0.88))) : W, now = `${W}x${H}x${look}x${state}`;
      const part = e.firstElementChild as HTMLElement; e.style.width = `${w}px`; part.style.width = want ? `${want}px` : ''; let h = e.offsetHeight, inner = Math.max(w, e.scrollWidth), most = 1;
      /* One line on its own, such as a button or a rating, stands in the middle and a little larger. */
      if (h < 84 && id !== 'skeleton' && id !== 'progress') { e.style.width = 'max-content'; part.style.width = 'max-content'; if (e.offsetWidth >= 16 && e.offsetWidth <= W && e.offsetHeight <= h + 1) { inner = e.offsetWidth; h = e.offsetHeight; most = 1.35; } else { e.style.width = `${w}px`; part.style.width = want ? `${want}px` : ''; } }
      /* Content that is still arriving may only make it smaller, never larger and smaller again. */
      if (size.current !== now) { size.current = now; least.current = 1; }
      const raw = Math.min(most, W / inner, H / h); if (most > 1) least.current = Math.max(least.current, most); least.current = Math.min(least.current, raw); const k = small ? least.current : Math.max(demo.card ? demo.card : want >= 860 ? 0.52 : LEAST, least.current);
      setFit((x) => { const n = { w, k, over: h * k > H + 2, ok: true }; return x.w === n.w && x.k === n.k && x.over === n.over && x.ok ? x : n; });
    };
    measure(); const o = new ResizeObserver(measure); o.observe(b); o.observe(e); return () => o.disconnect();
  }, [demo, look, roomy, id, small, state]);
  /* Nothing that moves in the background costs time while the card is away. */
  useEffect(() => { const b = box.current; if (!b) return; const o = new IntersectionObserver(([x]) => b.classList.toggle('paused', !x.isIntersecting), { rootMargin: '80px' }); o.observe(b); return () => o.disconnect(); }, []);
  return (
    <div ref={box} data-over={fit.over || undefined} className={`absolute ${small ? 'inset-2.5' : 'inset-6'} data-over:bottom-0 data-over:overflow-clip data-over:[mask-image:linear-gradient(#000_calc(100%-72px),transparent)]`}>
      {failed ? <div className="grid h-full place-content-center justify-items-center text-center"><p className="hint">This preview did not load.</p><button className="btn btn-line btn-sm relative z-20 mt-2" onClick={(e) => { e.preventDefault(); retry(); }}>Try again</button></div>
        : demo && <div inert className={`absolute left-1/2 font-g-sans text-[16px] text-g-ink transition-[opacity,transform] duration-300 ease-out ${fit.ok ? 'opacity-100' : 'opacity-0'}`} style={fit.over ? { top: 0, transformOrigin: '50% 0', transform: `translateX(-50%) scale(${fit.k})` } : { top: '50%', transform: `translate(-50%, -50%) scale(${fit.k})` }}><div ref={body} className="flex justify-center"><div className="min-w-0 max-w-full" style={{ width: demo.width }}><Framed demo={demo}><Live demo={demo} values={state === 'Default' ? undefined : demo.states[state]} /></Framed></div></div></div>}
    </div>
  );
}
export function FitPreview({ moving, ...p }: { id: string; module: string; roomy: boolean; moving: boolean; step?: number; small?: boolean; onStates?: (names: string[]) => void }) { const backdrop = view.use((s) => s.backdrop), glow = view.use((s) => s.glow); return OPENS.has(p.id) && !p.small ? <OpenPreview id={p.id} roomy={p.roomy} /> : <><Ground id={p.id} mode={backdrop} glow={glow && !p.small} moving={moving} /><Fit {...p} /></>; }
