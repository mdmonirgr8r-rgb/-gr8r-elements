import { z } from 'zod';
import { body, HttpError, json, limit, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId, type Tables } from '@/lib/server/db';
import { ownDesign } from '@/lib/server/email';
const out = (r: Tables['email_comments']) => ({ id: r._id, author: r.author, node: r.node, body: r.body, done: r.done, userId: r.user_id, createdAt: r.created_at });
export const GET = route(async (req) => { const u = await requireUser(), d = await ownDesign(u, new URL(req.url).searchParams.get('design') ?? ''); return json({ comments: (await (await col('email_comments')).find({ design_id: d.id }).sort({ created_at: 1, _id: 1 }).toArray()).map(out) }); });
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ design: z.uuid(), node: z.string().max(40).default(''), body: z.string().trim().min(1, 'Write a comment').max(2000) })), d = await ownDesign(u, b.design); limit(`comment:${u.id}`, 60, 600e3); const c = { _id: newId(), design_id: d.id, user_id: u.id, author: u.name, node: b.node, body: b.body, done: false, created_at: new Date() }; await (await col('email_comments')).insertOne(c); return json({ comment: out(c) }, { status: 201 }); });
/** The owner of a design manages every comment on it, also those of reviewers. */
const mine = async (id: string, user: string) => { const c = await (await col('email_comments')).findOne({ _id: id }); if (!c || !(await (await col('email_designs')).findOne({ _id: c.design_id, user_id: user }, { projection: { _id: 1 } }))) throw new HttpError(404, 'That comment does not exist.', 'missing'); };
export const PATCH = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), done: z.boolean() })); await mine(b.id, u.id); await (await col('email_comments')).updateOne({ _id: b.id }, { $set: { done: b.done } }); return json({ ok: true }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await mine(b.id, u.id); await (await col('email_comments')).deleteOne({ _id: b.id }); return json({ ok: true }); });
