import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, requireUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { item } from '@/lib/server/items';
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ name: z.string().trim().min(1, 'Name the collection').max(80), folder: z.string().trim().max(60).default(''), items: z.array(item).max(2000).default([]) })), db = await getDb(), max = limits(u).collections;
  const c = await db.tx(async (q) => {
    await q('select 1 from users where id = $1 for update', [u.id]); // serialises the limit check per user
    const [{ n }] = await q<{ n: number }>('select count(*)::int n from collections where user_id = $1', [u.id]);
    if (n >= max) throw new HttpError(402, `Free accounts keep up to ${max} collections. Pro removes the limit.`, 'upgrade');
    const [row] = await q<{ id: string }>('insert into collections (user_id,name,folder) values ($1,$2,$3) returning id,name,folder,share_token as "shareToken",updated_at as "updatedAt"', [u.id, b.name, b.folder]);
    let p = 0; for (const i of b.items) await q('insert into collection_items values ($1,$2,$3,$4) on conflict do nothing', [row.id, i.kind, i.id, p++]);
    return { ...row, items: b.items };
  });
  return json({ collection: c }, { status: 201 });
});
