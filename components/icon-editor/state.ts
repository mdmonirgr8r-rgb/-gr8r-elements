'use client';
import { useCallback, useReducer } from 'react';
import type { LayerEdit, RenderOptions } from '@gr8rstudio/core';
/** Shared appearance for every open icon, plus layer edits and order kept per icon. */
export interface Doc { ids: string[]; o: RenderOptions; layers: Record<string, Record<string, LayerEdit>>; order: Record<string, string[]>; motion: string }
interface H { past: Doc[]; now: Doc; next: Doc[]; key: string; at: number }
type A = { t: 'edit'; fn: (d: Doc) => Doc; key: string } | { t: 'undo' | 'redo' };
/** Edits with the same key inside 600ms merge, so one slider drag is one undo step. */
function reduce(h: H, a: A): H {
  if (a.t === 'undo') return h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], next: [h.now, ...h.next], key: '', at: 0 } : h;
  if (a.t === 'redo') return h.next.length ? { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1), key: '', at: 0 } : h;
  if (a.t !== 'edit') return h;
  const now = a.fn(h.now), t = Date.now(); if (now === h.now) return h;
  const merge = a.key !== '' && a.key === h.key && t - h.at < 600;
  return { past: merge ? h.past : [...h.past.slice(-99), h.now], now, next: [], key: a.key, at: t };
}
export function useDoc(initial: Doc) {
  const [h, send] = useReducer(reduce, { past: [], now: initial, next: [], key: '', at: 0 });
  return { doc: h.now, canUndo: h.past.length > 0, canRedo: h.next.length > 0, undo: useCallback(() => send({ t: 'undo' }), []), redo: useCallback(() => send({ t: 'redo' }), []), edit: useCallback((fn: (d: Doc) => Doc, key = '') => send({ t: 'edit', fn, key }), []) };
}
export const forIcon = (d: Doc, id: string): RenderOptions => ({ ...d.o, layers: d.layers[id], order: d.order[id] });
