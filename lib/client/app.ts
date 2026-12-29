'use client';
import type { Glyph, RenderOptions, StyleId } from '@gr8rstudio/core';
import { STYLES } from '@gr8rstudio/core';
import { createStore } from './store';
import { sound } from '@/lib/audio/manager';
import type { Plan } from '@/lib/plans';
export type Kind = 'icon' | 'illustration' | 'motion' | '3d' | 'avatar' | 'gradient' | 'component' | 'palette' | 'template';
export interface Ref { kind: Kind; id: string }
export interface Account { id: string; email: string; name: string; plan: Plan; createdAt: string; planUntil: string | null; billing: boolean; testing?: boolean; canTest?: boolean }
export interface Collection { id: string; name: string; folder: string; shareToken: string | null; items: Ref[]; updatedAt: string }
export interface Preset { id: string; name: string; data: RenderOptions }
export interface Toast { id: number; text: string; tone: 'ok' | 'bad' | 'plain'; action?: { label: string; href?: string; run?: () => void } }

/** Look applied across the browser, quick panel and exports. */
export const look = createStore({ style: 'line' as StyleId, size: 32, color: '', color2: '', stroke: 0, animated: false, density: 'comfortable' as 'compact' | 'comfortable' | 'spacious', pixels: 24 as 16 | 24 | 32 }, { key: 'lumora.look', keys: ['style', 'size', 'color', 'color2', 'stroke', 'animated', 'density', 'pixels'], check: (v) => (v.style && !STYLES.includes(v.style) ? {} : v) });
export const lookOptions = (l: ReturnType<typeof look.get>): RenderOptions => ({ style: l.style, size: l.size, color: l.color || undefined, color2: l.color2 || undefined, stroke: l.stroke || undefined, pixels: l.pixels });
export const app = createStore({ ready: false, user: null as Account | null, favorites: [] as Ref[], collections: [] as Collection[], presets: [] as Preset[], /** False on a server without a database. */ storage: true, toasts: [] as Toast[], drawer: false, search: false });
export const local = createStore({ recent: [] as string[], favorites: [] as Ref[], sidebar: true, emailRows: false, /** Components that were opened, newest first. */ recentComponents: [] as string[], /** Avatars that were opened or taken along, newest first. */ recentAvatars: [] as string[], /** The same for gradients. */ recentGradients: [] as string[] }, { key: 'lumora.local', keys: ['recentAvatars', 'recentComponents', 'recent', 'favorites', 'sidebar', 'emailRows'] });

let n = 0;
export function toast(text: string, tone: Toast['tone'] = 'ok', action?: Toast['action']) { const id = ++n; app.set((s) => ({ toasts: [...s.toasts.filter((t) => t.text !== text).slice(-2), { id, text, tone, action }] })); setTimeout(() => dismiss(id), action || tone === 'bad' ? 7000 : 2800); }
export const dismiss = (id: number) => app.set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
export class ApiError extends Error { constructor(public status: number, message: string, public code: string) { super(message); } }
export async function api<T = Record<string, unknown>>(path: string, method = 'GET', data?: unknown): Promise<T> {
  let r: Response; try { r = await fetch(`/api/${path}`, { method, headers: data ? { 'Content-Type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined }); } catch { throw new ApiError(0, 'You appear to be offline. Nothing was changed.', 'offline'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new ApiError(r.status, d.error ?? 'Request failed.', d.code ?? 'error'); return d;
}
/** Show the server's own message, with the step that resolves it. */
export function fail(e: unknown) { const x = e instanceof ApiError ? e : null; toast(x?.message ?? (e instanceof Error ? e.message : 'That did not work.'), 'bad', x?.code === 'upgrade' ? { label: 'See Pro', href: '/pro' } : x?.code === 'signin' ? { label: 'Sign in', href: '/signin' } : undefined); }
const same = (a: Ref, b: Ref) => a.kind === b.kind && a.id === b.id;
export async function boot() {
  try {
    const s = await api<{ user: Account | null; favorites: Ref[]; collections: Collection[]; presets: Preset[]; storage?: boolean }>('state');
    if (!s.user) { app.set({ ...s, favorites: local.get().favorites, ready: true }); return; }
    const mine = local.get().favorites.filter((f) => !s.favorites.some((x) => same(x, f)));
    if (mine.length) { await api('favorites', 'POST', { add: mine }); local.set({ favorites: [] }); }
    app.set({ ...s, favorites: [...mine, ...s.favorites], ready: true });
  } catch (e) { app.set({ favorites: local.get().favorites, ready: true }); fail(e); }
}
export async function toggleFavorite(ref: Ref) {
  const before = app.get().favorites, on = !before.some((f) => same(f, ref)), next = on ? [ref, ...before] : before.filter((f) => !same(f, ref));
  app.set({ favorites: next }); sound.play(on ? 'favorite' : 'deselect');
  if (!app.get().user) { local.set({ favorites: next }); return; }
  try { await api('favorites', 'POST', on ? { add: [ref] } : { remove: [ref] }); } catch (e) { app.set({ favorites: before }); fail(e); }
}
export const useFavorite = (ref: Ref) => app.use((s) => s.favorites.some((f) => same(f, ref)));
export async function createCollection(name: string, items: Ref[] = [], folder = '') { const { collection } = await api<{ collection: Collection }>('collections', 'POST', { name, items, folder }); app.set((s) => ({ collections: [...s.collections, collection] })); sound.play('collection'); return collection; }
export async function patchCollection(id: string, p: Partial<Pick<Collection, 'name' | 'folder' | 'items'>> & { share?: boolean }) {
  const before = app.get().collections, { share, ...rest } = p;
  app.set({ collections: before.map((c) => (c.id === id ? { ...c, ...rest } : c)) });
  try { const { collection } = await api<{ collection: Pick<Collection, 'shareToken'> }>(`collections/${id}`, 'PATCH', p); if (share !== undefined) app.set((s) => ({ collections: s.collections.map((c) => (c.id === id ? { ...c, shareToken: collection.shareToken } : c)) })); }
  catch (e) { app.set({ collections: before }); throw e; }
}
export async function addToCollection(id: string, refs: Ref[]) { const c = app.get().collections.find((x) => x.id === id)!, fresh = refs.filter((r) => !c.items.some((i) => same(i, r))); if (!fresh.length) { toast(`Already in ${c.name}`, 'plain'); return; } await patchCollection(id, { items: [...c.items, ...fresh] }); sound.play('collection'); toast(`Added ${fresh.length === 1 ? '1 item' : `${fresh.length} items`} to ${c.name}`); }
export function track(type: 'view' | 'copy' | 'download', refs: Ref[], format = '') { if (refs.length) api('events', 'POST', { type, format, items: refs.slice(0, 600) }).catch(() => { /* analytics never interrupts work */ }); }
export function visited(g: Glyph) { local.set((s) => ({ recent: [g.id, ...s.recent.filter((x) => x !== g.id)].slice(0, 40) })); track('view', [{ kind: 'icon', id: g.id }]); }
