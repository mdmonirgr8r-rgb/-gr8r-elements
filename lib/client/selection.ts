'use client';
import { GLYPH_MAP, type Glyph } from '@gr8rstudio/core';
import { createStore } from './store';
import { sound } from '@/lib/audio/manager';
export const selection = createStore({ on: false, ids: [] as string[], last: '' });
export const toggleSelect = (id: string, range?: string[]) => {
  const { ids, last } = selection.get();
  if (range && last && range.includes(last)) { const [a, b] = [range.indexOf(last), range.indexOf(id)].sort((x, y) => x - y); selection.set({ on: true, ids: [...new Set([...ids, ...range.slice(a, b + 1)])], last: id }); sound.play('select'); return; }
  const has = ids.includes(id); selection.set({ on: true, ids: has ? ids.filter((x) => x !== id) : [...ids, id], last: id }); sound.play(has ? 'deselect' : 'select');
};
export const clearSelection = () => { selection.set({ ids: [], on: false, last: '' }); sound.play('deselect'); };
export const glyphs = (ids: string[]) => ids.map((i) => GLYPH_MAP.get(i)).filter((g): g is Glyph => !!g);
