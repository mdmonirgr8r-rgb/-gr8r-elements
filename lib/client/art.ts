'use client';
import { useEffect, useReducer, useRef } from 'react';
import { renderIcon, type Glyph, type RenderOptions } from '@gr8rstudio/core';
/**
 * Still pictures for grids. Each drawing is worked out once, in a worker, and kept. The newest requests go first,
 * so what has just scrolled into view is drawn before what has already left it.
 */
const KEEP = 5000, BATCH = 4, done = new Map<string, string>(), waiting = new Map<string, { g: Glyph; o: RenderOptions; tell: Set<() => void> }>(), busy = new Map<string, { g: Glyph; o: RenderOptions; tell: Set<() => void> }>();
interface Hand { post: (l: [string, string, RenderOptions][]) => void; load: number }
let hands: Hand[] | null = null, planned = false;
const settle = (key: string, html: string) => { done.set(key, html); if (done.size > KEEP) for (const k of done.keys()) { done.delete(k); if (done.size <= KEEP * .9) break; } const job = busy.get(key); busy.delete(key); job?.tell.forEach((f) => f()); };
/** Without workers the page draws in short turns and lets the browser breathe between them. */
const alone = (): Hand => { const hand: Hand = { load: 0, post: (l) => { setTimeout(() => { for (const [key, , o] of l) { const job = busy.get(key); if (job) settle(key, renderIcon(job.g, o)); } hand.load--; next(); }); } }; return hand; };
const crew = (): Hand[] => {
  if (hands) return hands; hands = []; const n = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
  if (typeof Worker === 'undefined') return (hands = [alone()]);
  for (let i = 0; i < n; i++) try {
    const w = new Worker(new URL('./art.worker.ts', import.meta.url), { type: 'module' }), out = new Set<string>(), hand: Hand = { load: 0, post: (l) => { l.forEach(([k]) => out.add(k)); w.postMessage(l); } };
    w.onmessage = ({ data }: MessageEvent<[string, string][]>) => { for (const [key, html] of data) { out.delete(key); settle(key, html); } hand.load--; next(); };
    // A worker that cannot start hands its work back.
    w.onerror = () => { w.terminate(); for (const k of out) { const job = busy.get(k); busy.delete(k); if (job) waiting.set(k, job); } hands = hands!.filter((x) => x !== hand); if (!hands.length) hands.push(alone()); next(); };
    hands.push(hand);
  } catch { /* handled below */ }
  if (!hands.length) hands.push(alone()); return hands;
};
function next() { planned = false; for (const hand of [...crew(), ...crew()]) { if (hand.load >= 2 || !waiting.size) continue; const l = [...waiting].slice(-BATCH).reverse(); for (const [k, job] of l) { waiting.delete(k); busy.set(k, job); } hand.load++; hand.post(l.map(([k, job]) => [k, job.g.id, job.o])); } }
const ask = (key: string, g: Glyph, o: RenderOptions, tell: () => void) => { const job = busy.get(key) ?? waiting.get(key) ?? { g, o, tell: new Set<() => void>() }; job.tell.add(tell); if (!busy.has(key)) waiting.set(key, job); if (!planned) { planned = true; queueMicrotask(next); } return () => { job.tell.delete(tell); if (!job.tell.size) waiting.delete(key); }; };
/** Starts the workers before the grid asks, while the page is still being set up. */
export const warm = () => { if (typeof window !== 'undefined') crew(); };
/** The still picture of an icon. With `lazy` it may be empty at first, and an old look stays until the new one is ready. */
export function useArt(g: Glyph, o: RenderOptions, uid: string, lazy: boolean): string {
  const [, again] = useReducer((n: number) => n + 1, 0), last = useRef<{ id: string; html: string }>({ id: '', html: '' }), full = { ...o, uid, xmlns: false }, key = `${g.id}|${JSON.stringify(full)}`; let html = done.get(key);
  if (html === undefined && !lazy) { html = renderIcon(g, full); done.set(key, html); }
  useEffect(() => { if (!done.has(key)) return ask(key, g, full, again); }, [key]); // eslint-disable-line
  if (html !== undefined) last.current = { id: g.id, html }; return html ?? (last.current.id === g.id ? last.current.html : '');
}
