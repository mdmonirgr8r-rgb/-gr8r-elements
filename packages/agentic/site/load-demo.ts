'use client';
import { useEffect, useState } from 'react';
import type { Demo } from '@/demos/kit';
type Module = { default: Record<string, Demo> };
const cache = new Map<string, Promise<Module>>();
/** One bundle for each file in demos/, loaded when it is needed. A load that failed is tried again the next time. */
export const loadDemos = (module: string) => {
  let p = cache.get(module);
  if (!p) {
    /* A short break in the connection is common, so it is tried a second time before anyone sees it. */
    p = (import(`../demos/${module}.tsx`) as Promise<Module>).catch(() => new Promise((f) => setTimeout(f, 1500)).then(() => import(`../demos/${module}.tsx`) as Promise<Module>));
    p.catch(() => cache.delete(module));
    cache.set(module, p);
  }
  return p;
};
export function useDemo(id: string, module: string) {
  const [d, set] = useState<Demo | null>(null),
    [failed, setFailed] = useState(false),
    [turn, setTurn] = useState(0);
  useEffect(() => {
    let on = true;
    setFailed(false);
    loadDemos(module).then(
      (m) => on && set(m.default[id] ?? null),
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [id, module, turn]);
  return { demo: d, failed, retry: () => setTurn((n) => n + 1) };
}
