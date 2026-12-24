'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useMedia } from './hooks';
import { createStore } from './store';
/** How the app and the previews look. Kept in this browser. */
export const view = createStore({ theme: 'system' as 'light' | 'dark' | 'system', look: 'clean' as 'clean' | 'classic', columns: 3 as 1 | 2 | 3, backdrop: 'solid' as 'solid' | 'gradient', glow: true }, { key: 'gr8r.view', keys: ['theme', 'look', 'columns', 'backdrop', 'glow'] });
/** Pages that are drawn for light only. */
export const LIGHT_ONLY = /^\/(marketing|qa|e|share)(\/|$)/;
export function useDark() { const t = view.use((s) => s.theme), device = useMedia('(prefers-color-scheme: dark)'), path = usePathname(); return !LIGHT_ONLY.test(path) && (t === 'dark' || (t === 'system' && device)); }
export function ThemeSync() { const dark = useDark(); useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]); return null; }
