'use client';
import { api, app, fail, toast } from './app';
import { createStore } from './store';
import type { DesignMeta } from './email';
import type { Brand } from '@/lib/email/brand';
import type { Section } from '@/lib/email/schema';
export interface Asset { id: string; name: string; mime: string; w: number; h: number; size: number; src: string; createdAt: string }
export interface SavedBlock { id: string; name: string; data: Section[]; createdAt: string }
export interface BrandRow { id: string; name: string; data: Brand; active: boolean; updatedAt: string }
export interface Connection { id: string; kind: 'ai' | 'send' | 'mcp'; provider: string; name: string; config: Record<string, unknown>; status: 'new' | 'ok' | 'error'; message: string; checkedAt: string | null; hasSecret: boolean }
export interface Campaign { id: string; designId: string | null; connectionId: string | null; name: string; status: 'draft' | 'sending' | 'scheduled' | 'sent' | 'failed'; settings: Record<string, string>; remoteId: string | null; message: string; stats: Record<string, number> | null; updatedAt: string; provider?: string }
/** Lists that several screens share. Null means not loaded yet. */
export const data = createStore({ designs: null as DesignMeta[] | null, blocks: null as SavedBlock[] | null, brands: null as BrandRow[] | null, assets: null as Asset[] | null, used: 0, max: 0, connections: null as Connection[] | null, /** False when this server has no encryption key, so it cannot keep provider keys. */ canSave: true, campaigns: null as Campaign[] | null, failed: '' });
export type ListKey = 'designs' | 'blocks' | 'brands' | 'assets' | 'connections' | 'campaigns';
const busy = new Set<string>();
export async function load(k: ListKey, again = false) { if (!app.get().user) { data.set({ [k]: [] } as never); return; } if (busy.has(k) || (data.get()[k] && !again)) return; busy.add(k); try { data.set({ ...(await api<object>(`email/${k}`)), failed: '' } as never); } catch (e) { data.set({ failed: k }); fail(e); } finally { busy.delete(k); } }
export const activeBrand = () => data.get().brands?.find((b) => b.active) ?? null;
export async function uploadImage(f: Blob, name: string): Promise<Asset> {
  const b = new FormData(); b.append('file', f, name); let r: Response; try { r = await fetch('/api/email/assets', { method: 'POST', body: b }); } catch { throw new Error('You appear to be offline. Nothing was uploaded.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) { const { ApiError } = await import('./app'); throw new ApiError(r.status, d.error ?? 'The upload failed.', d.code ?? 'error'); } data.set((s) => ({ assets: [d.asset, ...(s.assets ?? [])], used: s.used + d.asset.size })); return d.asset;
}
/** Photos straight from a phone are far larger than any email needs, so they are scaled to 1,600 px before upload. */
export async function prepare(f: File): Promise<{ blob: Blob; name: string }> { if (f.type === 'image/svg+xml') throw new Error('SVG does not show in email. Export it as PNG first.'); if (!/^image\/(png|jpeg|gif|webp)$/.test(f.type)) throw new Error('Use a PNG, JPG, GIF or WebP image.'); if (f.type === 'image/gif' || f.size < 700_000) return { blob: f, name: f.name }; const m = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); c.getContext('2d')!.drawImage(m, 0, 0, c.width, c.height); const type = f.type === 'image/png' ? 'image/png' : 'image/jpeg', out = await new Promise<Blob | null>((r) => c.toBlob(r, type, .86)); return out && out.size < f.size ? { blob: out, name: f.name } : { blob: f, name: f.name }; }
export async function removeItem(k: 'blocks' | 'brands' | 'assets', id: string, text: string) { try { await api(`email/${k}`, 'DELETE', { id }); data.set((s) => ({ [k]: (s[k] as { id: string }[] | null)?.filter((x) => x.id !== id) }) as never); toast(text, 'plain'); if (k === 'brands') load('brands', true); } catch (e) { fail(e); } }
export async function saveBlock(name: string, sections: Section[]) { const { block } = await api<{ block: SavedBlock }>('email/blocks', 'POST', { name, sections }); data.set((s) => ({ blocks: [block, ...(s.blocks ?? [])] })); toast('Saved to your blocks'); }
export const ago = (d: string) => { const s = (Date.now() - new Date(d).getTime()) / 1000; if (s < 60) return 'just now'; for (const [n, l] of [[3600, 60], [86400, 3600], [604800, 86400]] as const) if (s < n) { const v = Math.floor(s / l), u = l === 60 ? 'minute' : l === 3600 ? 'hour' : 'day'; return `${v} ${u}${v === 1 ? '' : 's'} ago`; } return new Date(d).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' }); };
export const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
