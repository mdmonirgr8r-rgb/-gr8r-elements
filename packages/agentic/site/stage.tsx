'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { entries } from '@/catalog';
import { Weave, type WeaveFlow, type WeaveTone } from '@/components/gr8r/weave';
import { seedOf } from '@/lib/gr8r/canvas';
import { ErrorState } from '@/components/gr8r/empty-state';
import { ErrorBoundary } from '@/components/gr8r/error-boundary';
import { defaults, type AnyValues, type Demo } from '@/demos/kit';
import { useDemo } from '@/site/load-demo';

export type Look = 'clean' | 'classic';
/** Demos may use hooks, so they run as a component of their own. */
export function Live({ demo, values }: { demo: Demo; values?: AnyValues }) {
  const C = demo.render;
  return (
    <ErrorBoundary name="This example">
      <Run key={JSON.stringify(values)} render={C} values={{ ...defaults(demo.controls), ...values }} />
    </ErrorBoundary>
  );
}
function Run({ render, values }: { render: Demo['render']; values: AnyValues }) {
  return <>{render(values)}</>;
}
export interface StageMessage { type: 'gr8r-set'; values?: AnyValues; theme?: 'light' | 'dark'; look?: Look; still?: boolean; paused?: boolean; speed?: number; replay?: number; ground?: boolean }
/** The page inside the preview frame. It has a real window size, so media queries behave as on the device. */
export function Stage({ id, module, start, theme, look: firstLook = 'clean', still, open, woven }: { id: string; module: string; start: AnyValues; theme?: string; look?: Look; still?: boolean; /** Opens what waits behind the first button, for pictures of menus and dialogs. */ open?: boolean; /** Shows the woven ground. */ woven?: boolean }) {
  const { demo, failed, retry } = useDemo(id, module),
    [values, set] = useState(start),
    [look, setLook] = useState<Look>(firstLook),
    [turn, setTurn] = useState(0),
    [ground, setGround] = useState(!!woven),
    box = useRef<HTMLDivElement>(null);
  /* What the component needs with the space around it. The ground itself fills the whole window. */
  const inner = useRef<HTMLDivElement>(null), height = () => { const b = box.current!, i = inner.current; if (!i) return b.scrollHeight; const s = getComputedStyle(b); return Math.ceil(i.scrollHeight + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)); };
  const tell = () => { if (parent !== window && box.current) parent.postMessage({ type: 'gr8r-height', height: height() }, location.origin); };
  useEffect(() => {
    const root = document.documentElement, dark = (v: string) => root.classList.toggle('dark', v === 'dark');
    if (theme) dark(theme);
    if (still) root.classList.add('still');
    const on = (e: MessageEvent<StageMessage>) => {
      if (e.origin !== location.origin || e.data?.type !== 'gr8r-set') return;
      const m = e.data;
      if (m.values) set(m.values);
      if (m.theme) dark(m.theme);
      if (m.look) setLook(m.look);
      if (m.ground !== undefined) setGround(m.ground);
      if (m.replay !== undefined) setTurn(m.replay);
      root.classList.toggle('still', !!m.still);
      root.classList.toggle('paused', !!m.paused);
      /* Runs all CSS animations slower or faster, without touching the component. */
      if (m.speed) requestAnimationFrame(() => document.getAnimations().forEach((a) => (a.playbackRate = m.speed!)));
      tell();
    };
    addEventListener('message', on);
    /* Links between example pages keep the theme and the style. */
    const go = (e: MouseEvent) => { const a = (e.target as Element).closest?.('a[href^="/preview/"]'); if (!a || e.defaultPrevented) return; const u = new URL(a.getAttribute('href')!, location.origin); u.searchParams.set('theme', root.classList.contains('dark') ? 'dark' : 'light'); u.searchParams.set('style', box.current?.dataset.gStyle ?? 'clean'); a.setAttribute('href', u.pathname + u.search); };
    document.addEventListener('click', go, true);
    if (parent !== window) parent.postMessage({ type: 'gr8r-ready' }, location.origin);
    return () => { removeEventListener('message', on); document.removeEventListener('click', go, true); };
  }, [theme, still]);
  useEffect(() => {
    const b = box.current;
    if (!b || parent === window) return;
    const o = new ResizeObserver(tell);
    o.observe(inner.current ?? b);
    return () => o.disconnect();
  }, [demo]);
  useEffect(() => {
    if (!demo || !open) return;
    const t = setTimeout(() => {
      const e = box.current?.querySelector<HTMLElement>('button, a, [role=combobox], input, [data-state]'), o = { bubbles: true, cancelable: true, pointerType: 'mouse', button: 0 } as const; if (!e) return;
      const r = e.getBoundingClientRect(), at = { ...o, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      if (id === 'menu') { (box.current?.querySelector('[data-state]') ?? e).dispatchEvent(new MouseEvent('contextmenu', at)); return; }
      for (const n of ['pointerover', 'pointerenter', 'pointermove']) e.dispatchEvent(new PointerEvent(n, at)); e.dispatchEvent(new MouseEvent('mouseover', at));
      if (id === 'tooltip' || id === 'hover-card' || id === 'mobile-navigation') return;
      if (id === 'dropdown' || id === 'select') { e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return; }
      e.dispatchEvent(new PointerEvent('pointerdown', at)); e.dispatchEvent(new PointerEvent('pointerup', at)); if (e.getAttribute('data-state') !== 'open') e.click();
    }, 350);
    return () => clearTimeout(t);
  }, [demo, open, id]);
  const width = demo?.width ? { width: demo.width, maxWidth: '100%' } : { maxWidth: '100%' };
  return (
    <div ref={box} data-g-style={look} data-ready={demo ? '' : undefined} className={demo?.bleed ? 'min-h-dvh bg-g-bg font-g-sans text-[16px] text-g-ink' : `relative flex min-h-dvh items-center justify-center p-4 font-g-sans text-[16px] text-g-ink sm:p-10 ${look === 'classic' ? 'bg-g-sunken' : 'bg-g-raised'}`}>
      {ground && demo && !demo.bleed && <Ground id={id} moving={!still} />}
      {failed && <ErrorState message="This preview did not load. Check the connection." onRetry={retry} />}
      {demo && (demo.bleed ? <Live key={turn} demo={demo} values={values} /> : (
        <div ref={inner} className="relative flex w-full min-w-0 justify-center">
          <div className="min-w-0" style={width}>
            <Framed demo={demo}><Live key={turn} demo={demo} values={values} /></Framed>
          </div>
        </div>
      ))}
    </div>
  );
}
/** In Classic, a panel stands in a tray. What has no surface of its own, such as a line of text or a row of icons, gets a small plate, so it can be read on any ground. */
export function Framed({ demo, children }: { demo: Demo; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [plate, setPlate] = useState<'' | 'full' | 'thin'>('');
  useLayoutEffect(() => {
    const e = box.current?.firstElementChild; if (!e || demo.free || plate) return;
    const s = getComputedStyle(e), clear = /^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.backgroundColor); if (clear && s.backgroundImage === 'none') setPlate(parseFloat(s.borderTopWidth) && parseFloat(s.borderLeftWidth) ? 'thin' : 'full');
  }, [demo, plate]);
  const tray = demo.width && demo.width >= 360 && !demo.bare && !plate;
  return <div ref={box} className={tray ? 'g-tray' : plate === 'thin' ? 'rounded-g-lg bg-g-surface' : plate ? 'rounded-g-xl border border-g-line bg-g-surface p-3 shadow-g-1 sm:p-5' : 'min-w-0'}>{children}</div>;
}
const TONES: Record<string, readonly WeaveTone[]> = { agents: ['dusk', 'sea'], conversation: ['rose', 'dusk'], approvals: ['ember', 'rose'], reasoning: ['dusk', 'ember'], memory: ['moss', 'sea'], models: ['sea', 'dusk'], tools: ['slate', 'sea'], workflow: ['sea', 'moss'], analytics: ['dusk', 'ember', 'rose'], core: ['slate', 'rose', 'sea', 'moss', 'ember'], security: ['moss', 'ember'] }, FLOWS: readonly WeaveFlow[] = ['grass', 'waves', 'swirl', 'dunes', 'rain'], KIND = new Map(entries.map((e) => [e.id, e.category]));
/** Every component has a ground of its own: the color says the category, the weave is drawn from its name. */
export function Ground({ id, moving = false }: { id: string; moving?: boolean }) {
  const s = seedOf(id), t = TONES[KIND.get(id) ?? 'core'] ?? TONES.core;
  return <Weave seed={id} tone={t[Math.floor(s * 997) % t.length]} flow={FLOWS[Math.floor(s * 7919) % FLOWS.length]} moving={moving} strength={0.9} className="animate-g-in opacity-80 dark:opacity-90" />;
}
