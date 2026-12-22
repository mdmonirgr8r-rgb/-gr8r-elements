import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { limits, needPro, requireUser } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
import { docSchema, nameSchema, ownDesign, saveDesign } from '@/lib/server/email';
export const GET = route(async (_r, c) => { const u = await requireUser(); return json({ design: await ownDesign(u, (await c.params).id) }); });
export const PATCH = route(async (req, c) => {
  const u = await requireUser(), { id } = await c.params, b = await body(req, z.object({ name: nameSchema.optional(), doc: docSchema.optional(), rev: z.number().int().optional(), label: z.string().trim().max(80).optional(), collection: z.string().trim().max(60).optional(), kind: z.enum(['design', 'template']).optional(), share: z.boolean().optional() }));
  if (b.share !== undefined) { await ownDesign(u, id); if (b.share && !limits(u).sharing) throw needPro('Sharing a link'); const [d] = await q<{ shareToken: string | null }>(`update email_designs set share_token = ${b.share ? 'coalesce(share_token, $3)' : 'case when $3::text is null then null end'} where id = $1 and user_id = $2 returning share_token as "shareToken"`, [id, u.id, b.share ? randomBytes(18).toString('base64url') : null]); return json(d); }
  return json(await saveDesign(u, id, b));
});
export const DELETE = route(async (_r, c) => { const u = await requireUser(), d = await ownDesign(u, (await c.params).id); await q('delete from email_designs where id = $1 and user_id = $2', [d.id, u.id]); return json({ ok: true }); });
