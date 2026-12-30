import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, needPro, requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { item, unique } from '@/lib/server/items';
type C = { params: Promise<{ id: string }> };
const own = async (id: string, user: string) => { if (!z.uuid().safeParse(id).success || !(await (await col('collections')).findOne({ _id: id, user_id: user }, { projection: { _id: 1 } }))) throw new HttpError(404, 'That collection no longer exists.', 'missing'); };
export const PATCH = route<C>(async (req, { params }) => {
  const u = await requireUser(), { id } = await params; await own(id, u.id);
  const b = await body(req, z.object({ name: z.string().trim().min(1).max(80).optional(), folder: z.string().trim().max(60).optional(), items: z.array(item).max(2000).optional(), share: z.boolean().optional() }));
  if (b.share && !limits(u).sharing) throw needPro('Sharing a collection');
  const l = await col('collections'); if (b.share) await l.updateOne({ _id: id, share_token: null }, { $set: { share_token: randomBytes(12).toString('base64url') } }); // an address that is already out stays the same
  const c = await l.findOneAndUpdate({ _id: id, user_id: u.id }, { $set: { ...(b.name !== undefined ? { name: b.name } : {}), ...(b.folder !== undefined ? { folder: b.folder } : {}), ...(b.share === false ? { share_token: null } : {}), ...(b.items ? { items: unique(b.items) } : {}), updated_at: new Date() } }, { returnDocument: 'after' });
  if (!c) throw new HttpError(404, 'That collection no longer exists.', 'missing'); return json({ collection: { id: c._id, name: c.name, folder: c.folder, shareToken: c.share_token } });
});
export const DELETE = route<C>(async (_r, { params }) => { const u = await requireUser(), { id } = await params; await own(id, u.id); await (await col('collections')).deleteOne({ _id: id, user_id: u.id }); return json({ ok: true }); });
