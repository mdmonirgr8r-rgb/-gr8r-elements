'use client';
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { renderIcon, type Glyph, type Motion, type RenderOptions } from '@gr8rstudio/core';
import { Svg } from '../ui';
export interface Player { play(): void; pause(): void; restart(): void; seek(t: number): void }
/**
 * Plays the exact SVG that is exported. Control goes through the Web Animations API on its CSS animations.
 * With reduced motion the CSS is disabled by design, so frames are drawn from the same keyframe model instead.
 */
export function Stage({ g, mo, o, rate, reduced, size, ref, onTime, onState }: { g: Glyph; mo: Motion; o: RenderOptions; rate: number; reduced: boolean; size: number; ref: Ref<Player>; onTime: (t: number) => void; onState: (playing: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null), at = useRef(0), on = useRef(false), [frame, setFrame] = useState(1), total = mo.delay + mo.duration;
  const html = useMemo(() => renderIcon(g, { ...o, size, uid: 'ms', xmlns: false, motion: mo, trigger: 'load', ...(reduced ? { time: frame } : {}) }), [g, o, size, mo, reduced, frame]);
  const anims = useCallback(() => (box.current?.getAnimations({ subtree: true }) ?? []), []);
  useEffect(() => { if (reduced) return; for (const a of anims()) { a.playbackRate = rate; a.currentTime = at.current; on.current ? a.play() : a.pause(); } }, [html, rate, reduced, anims]);
  useEffect(() => { let id = 0; const tick = () => { if (on.current && !reduced) { const a = anims()[0]; if (a) { const t = Number(a.currentTime ?? 0); at.current = t; onTime(mo.loop ? (t < mo.delay ? t : mo.delay + ((t - mo.delay) % mo.duration)) : Math.min(t, total)); if (a.playState === 'finished') { on.current = false; onState(false); } } } id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id); }, [mo, total, reduced, anims, onTime, onState]);
  const seek = (t: number) => { at.current = t; if (reduced) setFrame(Math.max(0, (t - mo.delay) / mo.duration)); else for (const a of anims()) { a.pause(); a.currentTime = Math.min(t, total - .01); } on.current = false; onState(false); onTime(t); };
  useImperativeHandle(ref, () => ({ seek, pause() { on.current = false; anims().forEach((a) => a.pause()); onState(false); }, play() { if (reduced) { seek(total); return; } on.current = true; if (at.current >= total && !mo.loop) at.current = 0; anims().forEach((a) => { a.playbackRate = rate; a.currentTime = at.current; a.play(); }); onState(true); }, restart() { if (reduced) { seek(0); return; } at.current = 0; on.current = true; anims().forEach((a) => { a.playbackRate = rate; a.currentTime = 0; a.play(); }); onState(true); } }));
  return <div ref={box} data-stage><Svg html={html} /></div>;
}
