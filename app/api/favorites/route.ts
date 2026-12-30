import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
import { item } from '@/lib/server/items';
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ add: z.array(item).max(500).default([]), remove: z.array(item).max(500).default([]) })), row = (i: { kind: string; id: string }) => ({ user_id: u.id, kind: i.kind, item_id: i.id });
  const work = [...b.add.map((i) => ({ updateOne: { filter: row(i), update: { $setOnInsert: { _id: newId(), created_at: new Date() } }, upsert: true } })), ...b.remove.map((i) => ({ deleteOne: { filter: row(i) } }))];
  if (work.length) await (await col('favorites')).bulkWrite(work); // each step can be repeated, so half of it is never wrong
  return json({ ok: true });
});
