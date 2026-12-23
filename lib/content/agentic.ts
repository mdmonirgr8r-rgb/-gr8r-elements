import { CATEGORIES, entries, type Category } from '@/catalog';
import { examples } from '@/examples/list';
/** The Agentic Component Library, as Elements lists it. `id` is used for favorites and collections, `slug` in addresses. */
export const AGENTIC = entries.map((e) => ({ id: `agentic-${e.id}`, slug: e.id, name: e.name, note: e.description, category: e.category as Category, group: CATEGORIES[e.category] as string, source: e.source }));
export const AGENTIC_GROUPS: readonly string[] = [...Object.values(CATEGORIES), 'Whole screens', 'All'];
export const SCREENS = examples;
