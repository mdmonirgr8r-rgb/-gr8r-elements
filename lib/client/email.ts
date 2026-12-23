'use client';
import { createStore } from './store';
import { api, ApiError, app, fail, toast } from './app';
import { usedTemplate } from './email-library';
import * as ops from '@/lib/email/ops';
import type { Block, EmailDoc, Section, Theme } from '@/lib/email/schema';
import type { Place } from '@/lib/email/ops';
export interface DesignMeta { id: string; name: string; kind: 'design' | 'template'; collection: string; templateId: string | null; shareToken: string | null; subject: string; updatedAt: string; createdAt: string; local?: boolean }
export interface Design extends DesignMeta { doc: EmailDoc; rev: number }
export type Drop = { place: Place; x: number; y: number; w: number; box?: boolean } | null;
export type Payload = { ids?: string[]; make?: () => Block[] | Section[]; label: string; sections: boolean };
/** The picker that adds things. `at` is where a small menu opens first, `tab` is the open dialog. */
export interface Picker { place: Place; at?: { x: number; y: number }; tab?: 'layouts' | 'designs' | 'blocks' | 'saved'; swap?: string }
/** How this person likes the editor. Kept in the browser. */
export const ui = createStore({ mode: 'advanced' as 'quick' | 'advanced', theme: 'system' as 'light' | 'dark' | 'system', leftW: 272, rightW: 296, leftOpen: true, rightOpen: true }, { key: 'gr8r.email.workspace', keys: ['mode', 'theme', 'leftW', 'rightW', 'leftOpen', 'rightOpen'] });
export const setView = (view: 'd' | 't' | 'm') => ed.set({ view, mobile: view === 'm' });
/** A locked layer, or anything inside a locked section, cannot be moved, edited or deleted on the canvas. */
export const locked = (d: EmailDoc, id: string) => { const f = ops.find(d, id); return !!f && !!(f.section.lock || f.col?.lock || f.block?.lock); };
const free = (l: string[]) => { const d = ed.get().doc, ok = d ? l.filter((i) => !locked(d, i)) : []; if (ok.length < l.length) toast(ok.length ? 'Locked layers were left alone.' : 'That layer is locked. Unlock it in Layers first.', 'plain'); return ok; };
interface Shot { doc: EmailDoc; sel: string[] }
/** Everything the editor needs. Only the panels read from it, so typing never re-renders the page around the editor. */
export const ed = createStore({
  design: null as Design | null, doc: null as EmailDoc | null, sel: [] as string[], fresh: [] as string[], past: [] as Shot[], future: [] as Shot[], status: 'saved' as 'saved' | 'dirty' | 'saving' | 'error' | 'local',
  view: 'd' as 'd' | 't' | 'm', mobile: false, dark: false, hand: false, zoom: 1, left: 'blocks' as 'templates' | 'blocks' | 'layers' | 'assets' | 'brand', right: 'design' as 'design' | 'ai' | 'comments', hover: '', picker: null as Picker | null, small: 'canvas' as 'canvas' | 'left' | 'right', drag: null as Payload | null, drop: null as Drop, menu: null as { x: number; y: number; id: string } | null,
});
let key = '', at = 0;
/** One change. Edits with the same key inside 900 ms become one undo step, so undo walks back by thought and not by letter. */
export function commit(doc: EmailDoc, o: { key?: string; sel?: string[]; fresh?: string[] } = {}) {
  const s = ed.get(); if (!s.doc || doc === s.doc) return; const now = Date.now(), same = !!o.key && o.key === key && now - at < 900; key = o.key ?? ''; at = now;
  ed.set({ doc, sel: o.sel ?? s.sel, fresh: o.fresh ?? [], past: same ? s.past : [...s.past.slice(-99), { doc: s.doc, sel: s.sel }], future: [], status: 'dirty' }); later();
}
export const edit = (f: (d: EmailDoc) => EmailDoc, o?: Parameters<typeof commit>[1]) => { const d = ed.get().doc; if (!d) return; try { commit(f(d), o); } catch (e) { fail(e); } };
/** Ends the current typing step, so formatting is undone on its own. */
export const endStep = () => { key = ''; };
export function undo() { const s = ed.get(), p = s.past.at(-1); if (!p || !s.doc) return; key = ''; ed.set({ doc: p.doc, sel: p.sel.filter((i) => ops.find(p.doc, i)), fresh: [], past: s.past.slice(0, -1), future: [{ doc: s.doc, sel: s.sel }, ...s.future], status: 'dirty' }); later(); }
export function redo() { const s = ed.get(), n = s.future[0]; if (!n || !s.doc) return; key = ''; ed.set({ doc: n.doc, sel: n.sel, fresh: [], past: [...s.past, { doc: s.doc, sel: s.sel }], future: s.future.slice(1), status: 'dirty' }); later(); }
export const select = (id: string | null, add = false) => ed.set((s) => { if (!id) return s.sel.length ? { sel: [] } : {}; if (add) return { sel: s.sel.includes(id) ? s.sel.filter((x) => x !== id) : [...s.sel, id] }; return s.sel.length === 1 && s.sel[0] === id ? {} : { sel: [id] }; });
export const set = (id: string, p: Record<string, unknown>, k = Object.keys(p).join()) => edit((d) => ops.patch(d, id, p), { key: `${id}:${k}` });
export const setTheme = (p: Partial<Theme>, k = 'theme') => edit((d) => ops.patchTheme(d, p), { key: k });
/** Where a new item goes when it is added with a click: after the selection, or at the end. */
function here(d: EmailDoc, sections: boolean): Place { const f = ed.get().sel[0] ? ops.find(d, ed.get().sel[0]) : null; if (!f || (f.section.lock && !sections)) return { section: f ? f.si + 1 : d.sections.length }; if (sections) return { section: f.si + 1 }; return f.block ? { col: f.col!.id, at: f.bi! + 1 } : { col: (f.col ?? f.section.cols[0]).id, at: (f.col ?? f.section.cols[0]).blocks.length }; }
export function add(items: Block[] | Section[], to?: Place) { const d = ed.get().doc; if (!d || !items.length) return; const ids = items.map((i) => i.id), sec = 'cols' in items[0]; edit((x) => ops.insert(x, items, to ?? here(x, sec)), { sel: [ids[0]], fresh: ids }); if (ed.get().right !== 'design') ed.set({ right: 'design' }); requestAnimationFrame(() => document.querySelector(`[data-node="${ids[0]}"]`)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }
export const removeSel = () => { const l = free(ed.get().sel); if (l.length) edit((d) => l.reduce((x, i) => (ops.find(x, i) ? ops.remove(x, i) : x), d), { sel: [] }); };
export const duplicateSel = () => { const l = ed.get().sel, d = ed.get().doc; if (!l.length || !d) return; let doc = d; const out: string[] = []; for (const i of l) { const r = ops.duplicate(doc, i); doc = r.doc; out.push(r.id); } commit(doc, { sel: out, fresh: out }); };
export const nudgeSel = (by: 1 | -1) => { const l = free(ed.get().sel); if (l.length === 1) edit((d) => ops.nudge(d, l[0], by)); };
const CLIP = 'gr8r-email:';
export function copySel(cut = false) { const { sel, doc } = ed.get(); if (!doc || !sel.length) return false; const f = sel.map((i) => ops.find(doc, i)!).filter(Boolean), blocks = f.filter((x) => x.block).map((x) => x.block!), secs = f.filter((x) => !x.block).map((x) => x.section), text = CLIP + JSON.stringify(blocks.length ? blocks : secs); navigator.clipboard?.writeText(text).catch(() => {}); try { sessionStorage.setItem('gr8r.clip', text); } catch { /* private mode */ } if (cut) removeSel(); else toast(sel.length > 1 ? `${sel.length} items copied` : 'Copied', 'plain'); return true; }
export function pasteText(t: string) { if (!t.startsWith(CLIP)) return false; try { const l = JSON.parse(t.slice(CLIP.length)) as (Block | Section)[], sec = 'cols' in l[0], doc = ops.parseDoc({ ...ed.get().doc!, sections: sec ? (l as Section[]).map(ops.freshSection) : [ops.wrap((l as Block[]).map(ops.freshBlock))] }); add(sec ? doc.sections : doc.sections[0].cols[0].blocks); return true; } catch (e) { fail(e); return true; } }
export const pasteStored = () => { try { const t = sessionStorage.getItem('gr8r.clip'); if (t) pasteText(t); } catch { /* private mode */ } };

/* Saving. Signed in people save to their account. Everyone else keeps drafts in this browser until they sign in. */
const LOCAL = 'gr8r.email.drafts';
export const drafts = (): Design[] => { try { return JSON.parse(localStorage.getItem(LOCAL) ?? '[]'); } catch { return []; } };
export const putDraft = (d: Design) => { const l = [{ ...d, updatedAt: new Date().toISOString(), subject: d.doc.subject, local: true }, ...drafts().filter((x) => x.id !== d.id)]; try { localStorage.setItem(LOCAL, JSON.stringify(l.slice(0, 30))); return true; } catch { return false; } };
export const dropDraft = (id: string) => { try { localStorage.setItem(LOCAL, JSON.stringify(drafts().filter((x) => x.id !== id))); } catch { /* nothing stored */ } };
let timer: ReturnType<typeof setTimeout> | undefined, running: Promise<boolean> | null = null;
function later() { clearTimeout(timer); timer = setTimeout(() => void saveNow(), 1200); }
export async function saveNow(label?: string): Promise<boolean> {
  clearTimeout(timer); if (running) await running; const s = ed.get(), d = s.design, doc = s.doc; if (!d || !doc) return true; if (s.status === 'saved' && !label) return true;
  const run = (async () => {
    if (d.local) { const ok = putDraft({ ...d, doc }); ed.set({ status: ok ? 'local' : 'error', design: { ...d, doc } }); if (!ok) toast('This browser has no room left for drafts. Sign in to keep your work.', 'bad', { label: 'Sign in', href: '/signin' }); return ok; }
    ed.set({ status: 'saving' });
    try { const r = await api<{ rev: number; updatedAt: string }>(`email/designs/${d.id}`, 'PATCH', { name: d.name, doc, rev: ed.get().design!.rev, label }); ed.set((x) => ({ design: x.design?.id === d.id ? { ...x.design, doc, rev: r.rev, updatedAt: r.updatedAt } : x.design, status: x.doc === doc ? 'saved' : 'dirty' })); if (ed.get().doc !== doc) later(); try { localStorage.removeItem(`gr8r.email.rescue.${d.id}`); } catch { /* fine */ } return true; }
    catch (e) { ed.set({ status: 'error' }); try { localStorage.setItem(`gr8r.email.rescue.${d.id}`, JSON.stringify({ at: Date.now(), doc })); } catch { /* full */ } if (e instanceof ApiError && e.code === 'conflict') toast('This design was changed in another tab. Reload to see it, or save yours as a copy.', 'bad', { label: 'Save a copy', run: () => void copyDesign() }); else { fail(e); if (!(e instanceof ApiError) || e.status === 0 || e.status >= 500) timer = setTimeout(() => void saveNow(), 8000); } return false; }
  })(); running = run; const ok = await run; running = null; return ok;
}
async function copyDesign() { const s = ed.get(); if (!s.design || !s.doc) return; try { const { design } = await api<{ design: Design }>('email/designs', 'POST', { name: `${s.design.name} copy`, doc: s.doc }); location.href = `/marketing/editor/${design.id}`; } catch (e) { fail(e); } }
export const rename = (name: string) => { ed.set((s) => ({ design: s.design && { ...s.design, name }, status: 'dirty' })); later(); };
export function openDesign(d: Design) { key = ''; clearTimeout(timer); ed.set({ design: d, doc: d.doc, sel: [], fresh: [], past: [], future: [], hover: '', hand: false, picker: null, ...(d.doc.sections.length ? {} : { left: 'templates' as const }), status: d.local ? 'local' : 'saved', drag: null, drop: null, menu: null }); }
/** Creates a design and returns its address. Signed out visitors get a local draft. */
export async function create(o: { name?: string; doc?: EmailDoc; template?: string }): Promise<string> {
  if (o.template) usedTemplate(o.template); if (app.get().user) { const { design } = await api<{ design: Design }>('email/designs', 'POST', o); return design.id; }
  let { doc, name } = o; if (o.template) { const t = await api<{ doc: EmailDoc; name: string }>(`email/templates/${o.template}`); doc = t.doc; name ??= t.name; }
  const now = new Date().toISOString(), d: Design = { id: `local-${Math.random().toString(36).slice(2, 10)}`, name: name ?? 'Untitled email', kind: 'design', collection: '', templateId: o.template ?? null, shareToken: null, subject: '', createdAt: now, updatedAt: now, rev: 1, local: true, doc: ops.freshDoc(doc ?? ops.blankDoc()) };
  if (!putDraft(d)) throw new Error('This browser is blocking storage. Sign in to start a design.'); return d.id;
}
/** Moves browser drafts into the account after signing in. */
export async function claimDrafts() { const l = drafts(); let n = 0; for (const d of l) { try { await api('email/designs', 'POST', { name: d.name, doc: d.doc, template: undefined, from: d.templateId ?? undefined }); dropDraft(d.id); n++; } catch { break; } } if (n) toast(`${n === 1 ? '1 draft' : `${n} drafts`} moved to your account`); return n; }

/* Dragging. Works with mouse, pen and touch, and shows a line exactly where the item will land. */
export function startDrag(e: { clientX: number; clientY: number; pointerId: number; button: number }, p: Payload, o: { click?: () => void } = {}) {
  if (e.button) return; const d0 = ed.get().doc; if (p.ids && d0 && p.ids.some((i) => locked(d0, i))) return; const x0 = e.clientX, y0 = e.clientY; let on = false, raf = 0, ex = x0, ey = y0;
  const scroller = () => document.getElementById('em-scroll');
  const tick = () => { const s = scroller(); if (s) { const r = s.getBoundingClientRect(); if (ex > r.left && ex < r.right) { const top = ey - r.top, bot = r.bottom - ey; if (top < 70) s.scrollTop -= (70 - Math.max(0, top)) / 5; else if (bot < 70) s.scrollTop += (70 - Math.max(0, bot)) / 5; } } ed.set({ drop: locate(ex, ey, p) }); raf = requestAnimationFrame(tick); };
  const mv = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; ex = m.clientX; ey = m.clientY; if (!on && Math.hypot(ex - x0, ey - y0) > 5) { on = true; ed.set({ drag: p, menu: null }); document.body.style.cursor = 'grabbing'; raf = requestAnimationFrame(tick); } if (on) { m.preventDefault(); const g = document.getElementById('em-ghost'); if (g) g.style.transform = `translate(${ex + 12}px,${ey + 10}px)`; } };
  const end = (ok: boolean) => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', no); removeEventListener('keydown', esc, true); cancelAnimationFrame(raf); document.body.style.cursor = ''; const drop = ed.get().drop; ed.set({ drag: null, drop: null }); if (!on) { if (ok) o.click?.(); return; } addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 50); if (!ok || !drop) return; if (p.make) add(p.make(), drop.place); else if (p.ids) edit((d) => p.ids!.reduce((x, i) => ops.move(x, i, drop.place), d), { sel: p.ids }); };
  const stop = (c: Event) => { c.stopPropagation(); c.preventDefault(); }, up = (m: PointerEvent) => m.pointerId === e.pointerId && end(true), no = () => end(false), esc = (k: KeyboardEvent) => { if (k.key === 'Escape') { k.stopPropagation(); end(false); } };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', no); addEventListener('keydown', esc, true);
}
function locate(x: number, y: number, p: Payload): Drop {
  const d = ed.get().doc; if (!d) return null; const lay = document.getElementById('em-layers')?.getBoundingClientRect();
  if (lay && x >= lay.left && x <= lay.right && y >= lay.top && y <= lay.bottom) { const row = [...document.querySelectorAll<HTMLElement>('[data-layer]')].filter((r) => (p.sections ? r.dataset.kind === 's' : r.dataset.kind !== 's')).map((r) => ({ r, b: r.getBoundingClientRect() })).sort((a, b) => Math.abs(a.b.top + a.b.height / 2 - y) - Math.abs(b.b.top + b.b.height / 2 - y))[0]; if (!row) return null; const after = y > row.b.top + row.b.height / 2, f = ops.find(d, row.r.dataset.layer!); if (!f) return null; return { place: f.block ? { col: f.col!.id, at: f.bi! + (after ? 1 : 0) } : f.col ? { col: f.col.id, at: 0 } : { section: f.si + (after ? 1 : 0) }, x: row.b.left, y: after || f.col && !f.block ? row.b.bottom : row.b.top, w: row.b.width }; }
  const page = document.getElementById('em-page')?.getBoundingClientRect(), view = document.getElementById('em-scroll')?.getBoundingClientRect(); if (!page || !view || x < view.left || x > view.right || y < view.top || y > view.bottom) return null;
  const secs = [...document.querySelectorAll<HTMLElement>('[data-kind="section"]')].map((el) => ({ el, r: el.getBoundingClientRect() })); if (!secs.length) return { place: { section: 0 }, x: page.left, y: page.top, w: page.width, box: true };
  const between = () => { let i = secs.findIndex((s) => y < s.r.top + s.r.height / 2); if (i < 0) i = secs.length; return { place: { section: i }, x: page.left, y: i < secs.length ? secs[i].r.top : secs[i - 1].r.bottom, w: page.width }; };
  if (p.sections) return between(); const s = secs.find((v) => y >= v.r.top && y <= v.r.bottom); if (!s || y - s.r.top < 7 || s.r.bottom - y < 7) return between();
  const cols = [...s.el.querySelectorAll<HTMLElement>('[data-kind="column"]')].map((el) => ({ el, r: el.getBoundingClientRect() })), c = cols.sort((a, b) => far(a.r, x, y) - far(b.r, x, y))[0]; if (!c) return between();
  const bl = [...c.el.querySelectorAll<HTMLElement>('[data-kind="block"]')].map((el) => el.getBoundingClientRect()); let i = bl.findIndex((r) => y < r.top + r.height / 2); if (i < 0) i = bl.length;
  return { place: { col: c.el.dataset.node!, at: i }, x: c.r.left, y: !bl.length ? c.r.top : i < bl.length ? bl[i].top : bl[i - 1].bottom, w: c.r.width, box: !bl.length };
}
const far = (r: DOMRect, x: number, y: number) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
