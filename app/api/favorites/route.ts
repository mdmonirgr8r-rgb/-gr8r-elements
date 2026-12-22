import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { item } from '@/lib/server/items';
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ add: z.array(item).max(500).default([]), remove: z.array(item).max(500).default([]) })), db = await getDb();
  await db.tx(async (q) => { for (const i of b.add) await q('insert into favorites (user_id,kind,item_id) values ($1,$2,$3) on conflict do nothing', [u.id, i.kind, i.id]); for (const i of b.remove) await q('delete from favorites where user_id=$1 and kind=$2 and item_id=$3', [u.id, i.kind, i.id]); });
  return json({ ok: true });
});
