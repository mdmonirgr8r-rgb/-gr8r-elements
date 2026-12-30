import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { col, newId, plain, tx, type Tables } from '@/lib/server/db';
import { nameSchema, parse, syncBlock, usesOf } from '@/lib/server/email';
import { EMAIL_LIMITS } from '@/lib/plans';
import { blankDoc, section, type Section } from '@/lib/email/schema';
/** Saved blocks are stored as whole sections, checked the same way as a document. */
const sections = z.array(section).min(1).max(20).transform((s) => parse({ ...blankDoc(), sections: s }).sections as Section[]);
const out = (r: Tables['email_blocks']) => ({ id: r._id, name: r.name, data: r.data, rev: r.rev, createdAt: r.created_at, updatedAt: r.updated_at });
/** `?used=<id>` answers which emails are linked to a block. */
export const GET = route(async (req) => { const u = await requireUser(), used = new URL(req.url).searchParams.get('used'); if (used) return json({ uses: await usesOf(u, z.uuid().parse(used), true) }); return json({ blocks: (await (await col('email_blocks')).find({ user_id: u.id }).sort({ created_at: -1 }).toArray()).map(out) }); });
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ name: nameSchema, sections })), max = EMAIL_LIMITS[u.plan].blocks, blocks = await col('email_blocks'); if ((await blocks.countDocuments({ user_id: u.id })) >= max) throw u.plan === 'free' ? needPro(`More than ${max} saved blocks`) : new HttpError(409, `You have ${max} saved blocks. Delete some first.`, 'limit'); const now = new Date(), r = { _id: newId(), user_id: u.id, name: b.name, data: plain(b.sections), rev: 1, created_at: now, updated_at: now }; await blocks.insertOne(r); return json({ block: out(r) }, { status: 201 }); });
export const PATCH = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), name: nameSchema.optional(), sections: sections.optional() }));
  /* New contents reach every linked email in the same transaction. */
  const r = await tx(async (session) => { const x = await (await col('email_blocks')).findOneAndUpdate({ _id: b.id, user_id: u.id }, { $set: { ...(b.name ? { name: b.name } : {}), ...(b.sections ? { data: plain(b.sections) } : {}), updated_at: new Date() }, $inc: { rev: b.sections ? 1 : 0 } }, { session, returnDocument: 'after' }); if (!x) throw new HttpError(404, 'That block does not exist.', 'missing'); return { block: out(x), changed: b.sections ? await syncBlock(session, u.id, out(x)) : 0 }; }); return json(r); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await tx(async (session) => { await syncBlock(session, u.id, { id: b.id, data: null, rev: 0 }); await (await col('email_blocks')).deleteOne({ _id: b.id, user_id: u.id }, { session }); }); return json({ ok: true }); });
