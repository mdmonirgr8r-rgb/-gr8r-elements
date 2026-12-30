import { z } from 'zod';
import { blankDoc, emailDoc, type EmailDoc, type Section } from '@/lib/email/schema';
import { cleanDoc, freshDoc, OpError, parseDoc, relink } from '@/lib/email/ops';
import { TEMPLATE_META } from '@/lib/email/templates/meta';
import { EMAIL_LIMITS } from '@/lib/plans';
import { needPro, type User } from './auth';
import { col, isId, newId, plain, rows, tx, type Session, type Tables } from './db';
import { HttpError } from './http';
export interface DesignRow { id: string; name: string; kind: string; collection: string; templateId: string | null; shareToken: string | null; rev: number; doc: EmailDoc; createdAt: string; updatedAt: string; subject: string }
/** What a list needs. The documents stay in the database. */
export const LIST = { name: 1, kind: 1, collection: 1, template_id: 1, share_token: 1, rev: 1, created_at: 1, updated_at: 1, deleted_at: 1, 'doc.subject': 1 } as const;
type Design = Tables['email_designs'];
export const designRow = (r: Design): Omit<DesignRow, 'doc'> => ({ id: r._id, name: r.name, kind: r.kind, collection: r.collection, templateId: r.template_id, shareToken: r.share_token, rev: r.rev, createdAt: r.created_at.toISOString(), updatedAt: r.updated_at.toISOString(), subject: r.doc.subject });
/** Everything that depends on the contents of an email. Whatever writes a document writes these together. */
const content = (doc: EmailDoc) => ({ doc: plain(doc), refs: [...new Set(JSON.stringify(doc).toLowerCase().match(/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/g))] });
/** Keeps a copy of an email in its history. */
export const keepVersion = async (design: string, label: string, doc: EmailDoc, session?: Session) => { await (await col('email_versions')).insertOne({ _id: newId(), design_id: design, label, doc: plain(doc), created_at: new Date() }, { session }); };
const folder = async (user: string, name: string, session?: Session) => { await (await col('email_collections')).updateOne({ user_id: user, name }, { $setOnInsert: { _id: newId(), brand_id: null, created_at: new Date(), updated_at: new Date() } }, { upsert: true, session }); };
/** Deletes emails for good, with their history, comments and chats. Campaigns and tests that used them stay. */
export const purge = (filter: { _id?: string; user_id: string; deleted_at: { $ne: null } | { $lt: Date } }) => tx(async (session) => {
  const o = { session }, c = await col('email_designs'), ids = (await c.find(filter, { ...o, projection: { _id: 1 } }).toArray()).map((d) => d._id); if (!ids.length) return 0; const f = { design_id: { $in: ids } };
  for (const t of ['email_versions', 'email_comments', 'email_chats'] as const) await (await rows(t)).deleteMany(f, o); for (const t of ['email_campaigns', 'email_tests'] as const) await (await rows(t)).updateMany(f, { $set: { design_id: null } }, o);
  return (await c.deleteMany({ _id: { $in: ids } }, o)).deletedCount;
});
export const nameSchema = z.string().trim().min(1, 'Give it a name').max(120);
/** Documents are validated on the way in, and size is capped so one design cannot fill the database. */
export const docSchema = z.unknown().transform((v, c) => { if (JSON.stringify(v)?.length > 900_000) { c.addIssue({ code: 'custom', message: 'The email is too large to save' }); return z.NEVER; } const r = emailDoc.safeParse(v); if (!r.success) { r.error.issues.slice(0, 3).forEach((i) => c.addIssue({ code: 'custom', message: `${i.path.join('.')}: ${i.message}` })); return z.NEVER; } return cleanDoc(r.data); });
export async function ownDesign(u: { id: string }, id: string): Promise<DesignRow> { if (!isId(id)) throw new HttpError(404, 'That email does not exist.', 'missing'); const d = await (await col('email_designs')).findOne({ _id: id, user_id: u.id, deleted_at: null }); if (!d) throw new HttpError(404, 'That email does not exist, or it belongs to another account.', 'missing'); return { ...designRow(d), doc: d.doc }; }
/** The only way to a template's contents. Premium ones need Pro, and nothing about them ships to the browser before that. */
export async function templateDoc(id: string, plan: User['plan'] | null) { const m = TEMPLATE_META.find((t) => t.id === id); if (!m) throw new HttpError(404, 'There is no template with that name.', 'missing'); if (m.pro && !EMAIL_LIMITS[plan ?? 'free'].premium) throw needPro(`The ${m.name} template`); const { templateById } = await import('@/lib/email/templates'); return { meta: m, doc: templateById(id) }; }
export async function createDesign(u: User, o: { name?: string; doc?: EmailDoc; template?: string; from?: string; collection?: string; kind?: 'design' | 'template' }) {
  const c = await col('email_designs'); if ((await c.countDocuments({ user_id: u.id })) >= 1000) throw new HttpError(409, 'You have 1,000 designs. Delete some first.', 'limit');
  let doc = o.doc, name = o.name; if (o.template) { const t = await templateDoc(o.template, u.plan); doc = t.doc; name ??= t.meta.name; } doc ??= blankDoc();
  const kit = await (await col('email_brands')).findOne({ user_id: u.id, active: true }); if (kit?.data.apply && (o.template || !o.doc)) { const { applyBrand } = await import('@/lib/email/brand'); doc = applyBrand(doc, kit.data); }
  const now = new Date(), d: Design = { _id: newId(), user_id: u.id, name: name ?? 'Untitled email', kind: o.kind ?? 'design', collection: o.collection ?? '', template_id: o.template ?? (TEMPLATE_META.some((t) => t.id === o.from) ? o.from! : null), share_token: null, ...content(freshDoc(doc)), rev: 1, created_at: now, updated_at: now, deleted_at: null };
  await c.insertOne(d); if (o.collection) await folder(u.id, o.collection); return { ...designRow(d), doc: d.doc };
}
/** Saves with a revision check, and keeps a version at most every ten minutes, or whenever one is named. */
export async function saveDesign(u: { id: string }, id: string, p: { name?: string; doc?: EmailDoc; rev?: number; label?: string; collection?: string; kind?: 'design' | 'template' }) {
  const cur = await ownDesign(u, id); if (p.doc && p.rev !== undefined && p.rev !== cur.rev) throw new HttpError(409, 'This email was changed somewhere else since you opened it.', 'conflict');
  /* The document and its version are written together, and the answer goes out after the commit. */
  return tx(async (session) => {
    const d = await (await col('email_designs')).findOneAndUpdate({ _id: id, user_id: u.id, rev: cur.rev, deleted_at: null }, { $set: { name: p.name ?? cur.name, collection: p.collection ?? cur.collection, kind: (p.kind ?? cur.kind) as Design['kind'], ...(p.doc ? content(p.doc) : {}), ...(p.doc || (p.name && p.name !== cur.name) ? { updated_at: new Date() } : {}) }, $inc: { rev: p.doc ? 1 : 0 } }, { session, returnDocument: 'after', projection: LIST }); if (!d) throw new HttpError(409, 'This email was changed somewhere else since you opened it.', 'conflict');
    if (p.collection) await folder(u.id, p.collection, session);
    if (p.doc) {
      const c = await col('email_versions'), l = await c.find({ design_id: id }, { session, projection: { label: 1, created_at: 1 } }).sort({ created_at: -1, _id: -1 }).toArray();
      if (p.label || !l[0] || Date.now() - l[0].created_at.getTime() > 600e3) { await keepVersion(id, p.label ?? '', p.label ? p.doc : cur.doc, session); /* sixty stay, and the named ones stay longest */ const old = [...l.filter((v) => v.label), ...l.filter((v) => !v.label)].slice(59); if (old.length) await c.deleteMany({ _id: { $in: old.map((v) => v._id) } }, { session }); }
    }
    return designRow(d);
  });
}
export const parse = (v: unknown) => { try { return parseDoc(v); } catch (e) { throw new HttpError(400, e instanceof OpError ? e.message : 'That document is not valid.', 'invalid'); } };
export async function log(userId: string, connectionId: string | null, action: string, ok: boolean, message = '') { await col('connection_log').then((c) => c.insertOne({ _id: newId(), user_id: userId, connection_id: connectionId, action, ok, message: message.slice(0, 500), created_at: new Date() })).catch(() => { /* a log line never breaks the action */ }); }
/** Emails of this person that use an image, or a saved block when `link` is set. */
export const usesOf = async (u: { id: string }, id: string, link = false) => (await (await col('email_designs')).find({ user_id: u.id, deleted_at: null, ...(link ? { 'doc.sections.link.id': id } : { refs: id.toLowerCase() }) }, { projection: { name: 1, kind: 1, updated_at: 1 } }).toArray()).sort((a, b) => +b.updated_at - +a.updated_at).slice(0, 100).map((d) => ({ id: d._id, name: d.name, kind: d.kind }));
/** Puts the new contents of a saved block into every email that is linked to it, and keeps a version of each email first. Without contents it only cuts the links. */
export async function syncBlock(session: Session, userId: string, b: { id: string; data: Section[] | null; rev: number }): Promise<number> {
  const c = await col('email_designs'), l = await c.find({ user_id: userId, 'doc.sections.link.id': b.id }, { session, projection: { doc: 1 } }).toArray();
  for (const d of l) { const doc = relink(d.doc, b.id, b.data, b.rev); if (b.data) await keepVersion(d._id, 'Before a linked block changed', d.doc, session); await c.updateOne({ _id: d._id }, { $set: { ...content(doc), updated_at: new Date() }, $inc: { rev: 1 } }, { session }); } return l.length;
}
