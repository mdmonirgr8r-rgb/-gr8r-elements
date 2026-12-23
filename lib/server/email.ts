import { z } from 'zod';
import { blankDoc, emailDoc, type EmailDoc } from '@/lib/email/schema';
import { cleanDoc, freshDoc, OpError, parseDoc } from '@/lib/email/ops';
import { TEMPLATE_META } from '@/lib/email/templates/meta';
import { EMAIL_LIMITS } from '@/lib/plans';
import { needPro, type User } from './auth';
import { q } from './db';
import { HttpError } from './http';
export const COLS = `id, name, kind, collection, template_id as "templateId", share_token as "shareToken", rev, created_at as "createdAt", updated_at as "updatedAt", doc->>'subject' as subject`;
export interface DesignRow { id: string; name: string; kind: string; collection: string; templateId: string | null; shareToken: string | null; rev: number; doc: EmailDoc; createdAt: string; updatedAt: string; subject: string }
export const nameSchema = z.string().trim().min(1, 'Give it a name').max(120);
/** Documents are validated on the way in, and size is capped so one design cannot fill the database. */
export const docSchema = z.unknown().transform((v, c) => { if (JSON.stringify(v)?.length > 900_000) { c.addIssue({ code: 'custom', message: 'The email is too large to save' }); return z.NEVER; } const r = emailDoc.safeParse(v); if (!r.success) { r.error.issues.slice(0, 3).forEach((i) => c.addIssue({ code: 'custom', message: `${i.path.join('.')}: ${i.message}` })); return z.NEVER; } return cleanDoc(r.data); });
export async function ownDesign(u: { id: string }, id: string): Promise<DesignRow> { if (!/^[\da-f-]{36}$/i.test(id)) throw new HttpError(404, 'That design does not exist.', 'missing'); const [d] = await q<DesignRow>(`select ${COLS}, doc from email_designs where id = $1 and user_id = $2`, [id, u.id]); if (!d) throw new HttpError(404, 'That design does not exist, or it belongs to another account.', 'missing'); return d; }
/** The only way to a template's contents. Premium ones need Pro, and nothing about them ships to the browser before that. */
export async function templateDoc(id: string, plan: User['plan'] | null) { const m = TEMPLATE_META.find((t) => t.id === id); if (!m) throw new HttpError(404, 'There is no template with that name.', 'missing'); if (m.pro && !EMAIL_LIMITS[plan ?? 'free'].premium) throw needPro(`The ${m.name} template`); const { templateById } = await import('@/lib/email/templates'); return { meta: m, doc: templateById(id) }; }
export async function createDesign(u: User, o: { name?: string; doc?: EmailDoc; template?: string; from?: string; kind?: 'design' | 'template' }) {
  const [{ n }] = await q<{ n: number }>('select count(*)::int as n from email_designs where user_id = $1', [u.id]); if (n >= 1000) throw new HttpError(409, 'You have 1,000 designs. Delete some first.', 'limit');
  let doc = o.doc, name = o.name; if (o.template) { const t = await templateDoc(o.template, u.plan); doc = t.doc; name ??= t.meta.name; } doc ??= blankDoc();
  const kit = (await q<{ data: { apply?: boolean } }>('select data from email_brands where user_id = $1 and active', [u.id]))[0]; if (kit?.data.apply && (o.template || !doc.sections.length)) { const { applyBrand } = await import('@/lib/email/brand'); doc = applyBrand(doc, kit.data as never); }
  const [d] = await q<DesignRow>(`insert into email_designs (user_id, name, kind, template_id, doc) values ($1,$2,$3,$4,$5::jsonb) returning ${COLS}, doc`, [u.id, name ?? 'Untitled email', o.kind ?? 'design', o.template ?? (TEMPLATE_META.some((t) => t.id === o.from) ? o.from : null), JSON.stringify(freshDoc(doc))]); return d;
}
/** Saves with a revision check, and keeps a version at most every ten minutes, or whenever one is named. */
export async function saveDesign(u: { id: string }, id: string, p: { name?: string; doc?: EmailDoc; rev?: number; label?: string; collection?: string; kind?: 'design' | 'template' }) {
  const cur = await ownDesign(u, id); if (p.doc && p.rev !== undefined && p.rev !== cur.rev) throw new HttpError(409, 'This design was changed somewhere else since you opened it.', 'conflict');
  const [d] = await q<DesignRow>(`update email_designs set name = $3, doc = $4::jsonb, collection = $5, kind = $6, rev = rev + $7, updated_at = case when $7 = 1 or name <> $3 then now() else updated_at end where id = $1 and user_id = $2 and rev = $8 returning ${COLS}`, [id, u.id, p.name ?? cur.name, JSON.stringify(p.doc ?? cur.doc), p.collection ?? cur.collection, p.kind ?? cur.kind, p.doc ? 1 : 0, cur.rev]); if (!d) throw new HttpError(409, 'This design was changed somewhere else since you opened it.', 'conflict');
  if (p.doc) { const [v] = await q<{ created_at: string }>('select created_at from email_versions where design_id = $1 order by created_at desc limit 1', [id]); if (p.label || !v || Date.now() - new Date(v.created_at).getTime() > 600e3) { await q('insert into email_versions (design_id, label, doc) values ($1,$2,$3::jsonb)', [id, p.label ?? '', JSON.stringify(p.label ? p.doc : cur.doc)]); await q(`delete from email_versions where design_id = $1 and id not in (select id from email_versions where design_id = $1 order by (label <> '') desc, created_at desc limit 60)`, [id]); } }
  return d;
}
export const parse = (v: unknown) => { try { return parseDoc(v); } catch (e) { throw new HttpError(400, e instanceof OpError ? e.message : 'That document is not valid.', 'invalid'); } };
export async function log(userId: string, connectionId: string | null, action: string, ok: boolean, message = '') { await q('insert into connection_log (user_id, connection_id, action, ok, message) values ($1,$2,$3,$4,$5)', [userId, connectionId, action, ok, message.slice(0, 500)]).catch(() => { /* a log line never breaks the action */ }); }
