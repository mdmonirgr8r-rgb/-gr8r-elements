'use client';
import { useEffect, useState, type RefObject } from 'react';
export function useMedia(q: string) { const [on, set] = useState(false); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [q]); return on; }
export const useReduced = () => useMedia('(prefers-reduced-motion: reduce)');
export function useSize(ref: RefObject<HTMLElement | null>) { const [s, set] = useState({ w: 0, h: 0 }); useEffect(() => { const el = ref.current; if (!el) return; const o = new ResizeObserver(() => set({ w: el.clientWidth, h: el.clientHeight })); o.observe(el); return () => o.disconnect(); }, [ref]); return s; }
