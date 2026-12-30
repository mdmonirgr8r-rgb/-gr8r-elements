import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, requireUser } from '@/lib/server/auth';
import { col, lockUser, newId, tx } from '@/lib/server/db';
import { item, unique } from '@/lib/server/items';
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ name: z.string().trim().min(1, 'Name the collection').max(80), folder: z.string().trim().max(60).default(''), items: z.array(item).max(2000).default([]) })), c = await col('collections'), max = limits(u).collections;
  const row = await tx(async (session) => {
    await lockUser(u.id, session); // serialises the limit check per user
    if ((await c.countDocuments({ user_id: u.id }, { session })) >= max) throw new HttpError(402, `Free accounts keep up to ${max} collections. Pro removes the limit.`, 'upgrade');
    const now = new Date(), r = { _id: newId(), user_id: u.id, name: b.name, folder: b.folder, share_token: null, items: unique(b.items), created_at: now, updated_at: now }; await c.insertOne(r, { session }); return r;
  });
  return json({ collection: { id: row._id, name: row.name, folder: row.folder, shareToken: null, updatedAt: row.updated_at, items: row.items } }, { status: 201 });
});
