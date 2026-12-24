'use client';
import { useEffect, useRef, useState } from 'react';
import { useSize } from '@/lib/gr8r/hooks';
import { view } from '@/lib/client/theme';
import type { AnyValues } from '@/demos/kit';
import type { Look, StageMessage } from '@/site/stage';
import type { Info } from './measure';
import { Overlay, RULER, Rulers, type InspectOptions } from './inspector';

export interface CanvasProps { /** Shows the woven ground when the visitor wants it. */ ground?: boolean; id: string; name: string; values?: AnyValues; dark: boolean; look: Look; /** Width of the screen in pixels. 0 fills the canvas. */ width: number; onWidth: (n: number) => void; /** Fixed height, for whole screens. */ height?: number; still?: boolean; paused?: boolean; speed?: number; replay?: number; device?: 'phone' | 'tablet' | ''; inspect: InspectOptions | null; info: Info | null; onInfo: (i: Info | null) => void; onSize?: (w: number, h: number, k: number) => void }
/** The ground follows the theme of the preview, which can differ from the page. These are the tokens `raised` and `sunken`. */
const g = (background: string, faint: string) => ({ background, '--g-faint': faint }) as React.CSSProperties, GROUND = { 'clean-light': g('#fafafa', '#717171'), 'clean-dark': g('#151515', '#96969f'), 'classic-light': g('#f7f7f7', '#717171'), 'classic-dark': g('#121212', '#96969f') };
/** The component in a frame with a real window size. When the frame is wider than the page, it is shown smaller, and still laid out at full size. */
export function Canvas({ ground = false, id, name, values, dark, look, width, onWidth, height, still = false, paused = false, speed = 1, replay = 0, device = '', inspect, info, onInfo, onSize }: CanvasProps) {
  const [box, size] = useSize<HTMLDivElement>(), frame = useRef<HTMLIFrameElement>(null), [auto, setAuto] = useState(420), [ready, setReady] = useState(0), [drag, setDrag] = useState(false), at = useRef({ x: 0, w: 0 });
  const asked = view.use((s) => s.ground), woven = ground && asked;
  const edge = inspect?.rulers ? RULER : 0, room = Math.max(0, size.width - edge - (device ? 32 : 0)), w = width || room, k = room && w > room ? room / w : 1, floor = device ? 200 : inspect ? Math.max(520, Math.min(860, (typeof innerHeight === 'number' ? innerHeight : 900) - 121 - edge)) : room < 640 ? 380 : 540, h = height ?? Math.max(floor, Math.min(2400, auto));
  useEffect(() => { onSize?.(Math.round(w), Math.round(h), k); }, [w, h, k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const on = (e: MessageEvent) => { if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return; if (e.data?.type === 'gr8r-height') setAuto(e.data.height); if (e.data?.type === 'gr8r-ready') setReady((n) => n + 1); }; addEventListener('message', on); return () => removeEventListener('message', on); }, []);
  useEffect(() => { frame.current?.contentWindow?.postMessage({ type: 'gr8r-set', values, theme: dark ? 'dark' : 'light', look, still, paused, speed, replay, ground: woven } satisfies StageMessage, location.origin); }, [values, dark, look, still, paused, speed, replay, woven, ready]);
  const set = (n: number) => onWidth(Math.round(Math.max(280, Math.min(room, n))));
  return (
    <div ref={box} data-stage style={GROUND[`${look}-${dark ? 'dark' : 'light'}`]} className={`relative grid min-h-[540px] min-w-0 content-center overflow-hidden rounded-bl-2xl max-xl:rounded-br-2xl max-md:min-h-[380px] ${device ? 'py-6' : ''}`}>
      <div className="relative mx-auto" style={{ width: w * k + edge || '100%', height: h * k + edge }}>
                {inspect?.rulers && <Rulers w={w} h={h} k={k} box={info?.box} />}
        <div data-canvas className={`absolute overflow-hidden ${device ? `border border-line shadow-pop ${device === 'phone' ? 'rounded-[28px]' : 'rounded-[18px]'}` : ''}`} style={{ left: edge, top: edge, width: w * k || '100%', height: h * k }}>
          <iframe ref={frame} src={`/preview/${id}`} onLoad={() => setReady((n) => n + 1)} title={`${name}, live preview`} className={`origin-top-left ${drag ? 'pointer-events-none' : ''}`} style={{ width: w || '100%', height: h, transform: k < 1 ? `scale(${k})` : undefined }} />
          {inspect && <Overlay frame={frame} k={k} w={w} h={h} options={inspect} info={info} onInfo={onInfo} />}
        </div>
        {k === 1 && room > 340 && !inspect && !device && <button type="button" role="slider" aria-label="Width of the preview" aria-valuemin={280} aria-valuemax={Math.round(room)} aria-valuenow={Math.round(w)} onKeyDown={(e) => { const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key]; if (d) { e.preventDefault(); set(w + d); } }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at.current = { x: e.clientX, w }; setDrag(true); }} onPointerMove={(e) => { if (drag) set(at.current.w + (e.clientX - at.current.x) * 2); }} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} className="absolute inset-y-0 right-0 grid w-4 cursor-ew-resize touch-none place-items-center"><span className="h-8 w-[3px] rounded-full bg-line-strong transition-colors hover:bg-muted" /></button>}
      </div>
    </div>
  );
}
