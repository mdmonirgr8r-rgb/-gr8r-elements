import { GLYPHS } from '../../packages/core/src/index';
import { pairOf } from '../../packages/core/src/pair/drawn'; import type { Pair } from '../../packages/core/src/pair/kit';
export interface Item { id: string; name: string; kind: 'glyph' | 'badge' | 'pair'; category: string; badge?: string; base?: string; frame?: string }
/** Every icon of the library with the name of its status, if it has one. */
export const ITEMS: Item[] = GLYPHS.map((g) => ({ id: g.id, name: g.name, kind: g.kind, category: g.category, base: g.base, frame: g.frame, ...(g.kind === 'badge' ? { badge: g.id.slice(g.base!.length + 1) } : {}) }));
const byId = new Map(GLYPHS.map((g) => [g.id, g]));
export const make = (i: Item): Pair => pairOf(byId.get(i.id)!.shape)!;
