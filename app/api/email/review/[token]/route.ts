import { z } from 'zod';
import { body, HttpError, ip, json, limit, route } from '@/lib/server/http';
import { currentUser, requireUser } from '@/lib/server/auth';
import { col, newId, type Tables } from '@/lib/server/db';
const out = (r: Tables['email_comments']) => ({ id: r._id, author: r.author, body: r.body, done: r.done, createdAt: r.created_at });
const shared = async (token: string) => { const d = await (await col('email_designs')).findOne({ share_token: token, deleted_at: null }, { projection: { name: 1 } }); if (!d) throw new HttpError(404, 'This link is off or was never valid.', 'missing'); return d; };
/** Reviewers see the email and the comments. They can add one with an account, and change nothing else. */
export const GET = route(async (req, c) => { limit(`review:${ip(req)}`, 120, 60e3); const d = await shared((await c.params).token), u = await currentUser(); return json({ name: d.name, me: u?.name ?? null, comments: (await (await col('email_comments')).find({ design_id: d._id }).sort({ created_at: 1, _id: 1 }).toArray()).map(out) }); });
export const POST = route(async (req, c) => { const u = await requireUser(), d = await shared((await c.params).token), b = await body(req, z.object({ body: z.string().trim().min(1, 'Write a comment').max(2000) })); limit(`comment:${u.id}`, 30, 600e3); const comments = await col('email_comments'); if ((await comments.countDocuments({ design_id: d._id })) >= 500) throw new HttpError(409, 'This email has 500 comments already.', 'limit'); const r = { _id: newId(), design_id: d._id, user_id: u.id, author: u.name, node: '', body: b.body, done: false, created_at: new Date() }; await comments.insertOne(r); return json({ comment: out(r) }, { status: 201 }); });
