import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, needPro, requireUser } from '@/lib/server/auth';
import { col, isId } from '@/lib/server/db';
import { docSchema, nameSchema, ownDesign, purge, saveDesign } from '@/lib/server/email';
export const GET = route(async (_r, c) => { const u = await requireUser(); return json({ design: await ownDesign(u, (await c.params).id) }); });
export const PATCH = route(async (req, c) => {
  const u = await requireUser(), { id } = await c.params, b = await body(req, z.object({ name: nameSchema.optional(), doc: docSchema.optional(), rev: z.number().int().optional(), label: z.string().trim().max(80).optional(), collection: z.string().trim().max(60).optional(), kind: z.enum(['design', 'template']).optional(), share: z.boolean().optional() }));
  if (b.share !== undefined) { await ownDesign(u, id); if (b.share && !limits(u).sharing) throw needPro('Sharing a link'); const c = await col('email_designs'), own = { _id: id, user_id: u.id }; await (b.share ? c.updateOne({ ...own, share_token: null }, { $set: { share_token: randomBytes(18).toString('base64url') } }) : c.updateOne(own, { $set: { share_token: null } })); return json({ shareToken: (await c.findOne(own, { projection: { share_token: 1 } }))?.share_token ?? null }); }
  return json(await saveDesign(u, id, b));
});
/** Deleting moves an email to the trash for 30 days. `?forever` empties it for this one. The share link stops at once. */
export const DELETE = route(async (req, c) => { const u = await requireUser(), { id } = await c.params; if (!isId(id)) throw new HttpError(404, 'That email does not exist.', 'missing'); const forever = new URL(req.url).searchParams.get('forever') !== null, n = forever ? await purge({ _id: id, user_id: u.id, deleted_at: { $ne: null } }) : (await (await col('email_designs')).updateOne({ _id: id, user_id: u.id, deleted_at: null }, { $set: { deleted_at: new Date(), share_token: null } })).modifiedCount; if (!n) throw new HttpError(404, 'That email does not exist.', 'missing'); return json({ ok: true }); });
