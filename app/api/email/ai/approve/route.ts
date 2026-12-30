import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
/** Only the signed in person can answer, once, from the app. */
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), ok: z.boolean() })), r = await (await col('ai_approvals')).updateOne({ _id: b.id, user_id: u.id, ok: null }, { $set: { ok: b.ok } }); if (!r.modifiedCount) throw new HttpError(409, 'That question was already answered.', 'done'); return json({ ok: true }); });
