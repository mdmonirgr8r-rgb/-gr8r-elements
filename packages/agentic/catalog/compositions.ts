/** Larger parts and whole screens, made only of components from the library. */
export interface Composition { id: string; name: string; kind: 'block' | 'screen'; group: string; module: string; source: string; export: string; description: string }
import { BLOCKS } from './blocks';
import { SCREENS } from './screens';
const read = (kind: Composition['kind'], text: Record<string, string>) => Object.entries(text).flatMap(([group, t]) => t.trim().split('\n').filter(Boolean).map((l): Composition => { const [id, name, source, ex, description] = l.split('|'); return { id, name, kind, group, module: source.includes('/') ? 'screens-showcase' : `${kind}s-${source}`, source: source.includes('/') ? `${source}.tsx` : `${kind}s/${source}.tsx`, export: ex, description }; }));
export const compositions: Composition[] = [...read('block', BLOCKS), ...read('screen', SCREENS)];
