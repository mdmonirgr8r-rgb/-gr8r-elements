import { CATEGORIES, entries, VERSION, type Category } from '@/catalog';
import { compositions } from '@/catalog/compositions';
import variants from '@/generated/variants.json';
/** The component library as Elements lists it. `id` is used for favorites and collections, `slug` in addresses. */
export interface LibraryItem { id: string; slug: string; name: string; note: string; category: Category; group: string; module: string; source: string; interaction: 'static' | 'interactive' | 'animated'; also: Category[]; fresh: boolean; /** How many ready states it can be shown in. */ states: number; screen: 'all' | 'phone' | 'desktop'; words: string }
const PHONE = new Set(['mobile-navigation', 'mobile-dialog', 'mobile-agent-timeline', 'floating-action-button', 'bottom-sheet']), DESKTOP = new Set(['desktop-sidebar', 'workflow-minimap']);
export const AGENTIC: LibraryItem[] = entries.map((e) => ({ id: `agentic-${e.id}`, slug: e.id, name: e.name, note: e.description, category: e.category, group: CATEGORIES[e.category], module: e.module, source: e.source, interaction: e.interaction, also: e.also, fresh: e.since === VERSION, states: (variants as Record<string, number>)[e.id] ?? 1, screen: PHONE.has(e.id) ? 'phone' : DESKTOP.has(e.id) ? 'desktop' : 'all', words: `${e.name} ${e.description} ${e.aliases.join(' ')} ${CATEGORIES[e.category]} ${e.interaction} react component`.toLowerCase() }));
export const BLOCKS = compositions.filter((c) => c.kind === 'block');
export const SCREENS = compositions.filter((c) => c.kind === 'screen');
export { CATEGORIES, type Category };
/** Every word has to appear. A name that begins with the words comes first. */
export function find(q: string, list = AGENTIC) { const t = q.trim().toLowerCase(), w = t.split(/\s+/).filter(Boolean); if (!w.length) return list; const rank = (i: LibraryItem) => { const n = i.name.toLowerCase(); return n === t ? 0 : n.startsWith(t) ? 1 : w.every((x) => n.includes(x)) ? 2 : 3; }; return list.filter((i) => w.every((x) => i.words.includes(x))).sort((a, b) => rank(a) - rank(b)); }
