'use client';
import { useEffect, useState } from 'react';
import type { Category } from '@/catalog';
import type { Demo } from '@/demos/kit';
type Module = { default: Record<string, Demo> };
/* One bundle for each category, loaded when it is needed. */
const load: Record<Category, () => Promise<unknown>> = {
  identity: () => import('@/demos/identity'),
  execution: () => import('@/demos/execution'),
  orchestration: () => import('@/demos/orchestration'),
  conversation: () => import('@/demos/conversation'),
  tools: () => import('@/demos/tools'),
  review: () => import('@/demos/review'),
  charts: () => import('@/demos/charts'),
  developer: () => import('@/demos/developer'),
  core: () => import('@/demos/core'),
  patterns: () => import('@/demos/patterns'),
};
export function useDemo(id: string, category: Category) {
  const [d, set] = useState<Demo | null>(null);
  useEffect(() => {
    let on = true;
    void load[category]().then((m) => {
      if (on) set((m as Module).default[id] ?? null);
    });
    return () => {
      on = false;
    };
  }, [id, category]);
  return d;
}
