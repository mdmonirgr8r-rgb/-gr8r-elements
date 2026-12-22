export interface Item { id: string; name: string; style: string; tags: string[]; svg: string; /** Prefix the renderer put on every id. */ uid: string; /** Layer names that must exist after import. */ layers: string[] }
export type ToCode = { type: 'insert' | 'replace'; items: Item[]; component: boolean; size: number; title?: string } | { type: 'store'; key: string; value: unknown } | { type: 'ready' } | { type: 'resize'; h: number };
export type ToUi = { type: 'selection'; count: number } | { type: 'done'; text: string; bad?: boolean; report: Report[] } | { type: 'stored'; sets: SavedSet[]; prefs: Partial<Prefs> };
export interface Report { name: string; expected: number; found: number; vectors: number }
export interface SavedSet { name: string; ids: string[] }
export interface Prefs { style: string; color: string; size: number; component: boolean }
