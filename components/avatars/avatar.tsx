'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AVATAR_CSS, avatarParts, drawing, drawingNow, type AvatarMeta, type AvatarState, type Drawing } from '@/lib/avatars';

/** The movement of all avatars, once on a page. */
export const AvatarStyles = () => <style href="gr8r-avatars" precedence="default">{AVATAR_CSS}</style>;
let count = 0;
export interface AvatarProps { a: AvatarMeta; state?: AvatarState; animated?: boolean; /** The head turns to the pointer while it is over the element this points to. */ watch?: React.RefObject<HTMLElement | null>; /** A new number makes it hop once. */ hop?: number; className?: string; /** It is drawn at once and not when it comes near. */ eager?: boolean; /** For cards: smaller pictures, a third of the memory. */ small?: boolean }
/** One living avatar. It is drawn when it comes near the screen, and rests as soon as nobody can see it. */
export function Avatar({ a, state = 'idle', animated = true, watch, hop = 0, className = '', eager = false, small = false }: AvatarProps) {
  const box = useRef<HTMLDivElement>(null), uid = useRef(''), [near, setNear] = useState(eager), [d, setD] = useState<Drawing | null | undefined>(() => drawingNow(a)), [failed, setFailed] = useState(0); uid.current ||= `g${++count}-`;
  useEffect(() => { const e = box.current; if (!e) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) setNear(true); e.querySelector('svg.gv')?.classList.toggle('gv-paused', !x.isIntersecting); }, { rootMargin: '200px' }); o.observe(e); return () => o.disconnect(); }, []);
  useEffect(() => { if (!near) return; let on = true; drawing(a).then((x) => on && setD(x), () => on && failed < 2 && setTimeout(() => setFailed((n) => n + 1), 800)); return () => { on = false; }; }, [a, near, failed]);
  const html = useMemo(() => { if (!near || d === undefined) return ''; const p = avatarParts(a, d, { state, animated, uid: uid.current, ...(small ? { picture: (f: string) => `/avatars/solid/${f.replace('.webp', '-small.webp')}` } : {}) }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%" class="gv${animated ? ' gv-a gv-live' : ''}" data-state="${state}" style="${p.vars}" aria-hidden="true">${p.head}${p.face}${p.tail}${p.sign}</svg>`; }, [a, d, near, state, animated, small]);
  /* The pointer is followed without a render: two numbers on the drawing are enough. */
  useEffect(() => {
    const e = watch?.current; if (!e || !html || state === 'sleeping' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const turn = () => box.current?.querySelector<SVGElement>('.gv-turn'), move = (m: PointerEvent) => { if (m.pointerType === 'touch') return; const r = box.current!.getBoundingClientRect(), c = (v: number) => String(Math.max(-1, Math.min(1, v)).toFixed(2)), t = turn(); box.current!.firstElementChild?.classList.add('gv-follow'); t?.style.setProperty('--f', c(((m.clientX - r.left) / r.width - 0.5) * 1.8)); t?.style.setProperty('--v', c(((m.clientY - r.top) / r.height - 0.4) * 1.6)); }, leave = () => { const t = turn(); t?.style.setProperty('--f', '0'); t?.style.setProperty('--v', '0'); setTimeout(() => { if (e.matches(':hover')) return; box.current?.firstElementChild?.classList.remove('gv-follow'); t?.style.removeProperty('--f'); t?.style.removeProperty('--v'); }, 220); };
    e.addEventListener('pointermove', move); e.addEventListener('pointerleave', leave); return () => { e.removeEventListener('pointermove', move); e.removeEventListener('pointerleave', leave); };
  }, [watch, html, state]);
  useEffect(() => { const s = box.current?.querySelector('svg.gv'); if (!hop || !s || state === 'success' || state === 'error') return; s.classList.remove('gv-hi'); void s.getBoundingClientRect(); s.classList.add('gv-hi'); const t = setTimeout(() => s.classList.remove('gv-hi'), 1250); return () => clearTimeout(t); }, [hop]); // eslint-disable-line react-hooks/exhaustive-deps
  return html ? <div ref={box} className={className} dangerouslySetInnerHTML={{ __html: html }} /> : <div ref={box} className={className}><img src={`/avatars/still/${a.id}.webp`} alt="" loading="lazy" className="size-full" /></div>;
}
