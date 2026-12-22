import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, needPro, requireUser } from '@/lib/server/auth';
import { getDb, q } from '@/lib/server/db';
import { item } from '@/lib/server/items';
type C = { params: Promise<{ id: string }> };
const own = async (id: string, user: string) => { if (!z.uuid().safeParse(id).success || !(await q('select 1 from collections where id=$1 and user_id=$2', [id, user])).length) throw new HttpError(404, 'That collection no longer exists.', 'missing'); };
export const PATCH = route<C>(async (req, { params }) => {
  const u = await requireUser(), { id } = await params; await own(id, u.id);
  const b = await body(req, z.object({ name: z.string().trim().min(1).max(80).optional(), folder: z.string().trim().max(60).optional(), items: z.array(item).max(2000).optional(), share: z.boolean().optional() }));
  if (b.share && !limits(u).sharing) throw needPro('Sharing a collection');
  await (await getDb()).tx(async (t) => {
    if (b.name !== undefined) await t('update collections set name=$2 where id=$1', [id, b.name]);
    if (b.folder !== undefined) await t('update collections set folder=$2 where id=$1', [id, b.folder]);
    if (b.share !== undefined) await t('update collections set share_token = case when $2 then coalesce(share_token,$3) else null end where id=$1', [id, b.share, randomBytes(12).toString('base64url')]);
    if (b.items) { await t('delete from collection_items where collection_id=$1', [id]); let p = 0; for (const i of b.items) await t('insert into collection_items values ($1,$2,$3,$4) on conflict do nothing', [id, i.kind, i.id, p++]); }
    await t('update collections set updated_at = now() where id=$1', [id]);
  });
  const [c] = await q('select id,name,folder,share_token as "shareToken" from collections where id=$1', [id]);
  return json({ collection: c });
});
export const DELETE = route<C>(async (_r, { params }) => { const u = await requireUser(), { id } = await params; await own(id, u.id); await q('delete from collections where id=$1', [id]); return json({ ok: true }); });
