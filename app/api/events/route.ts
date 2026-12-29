import { z } from 'zod';
import { body, ip, json, limit, route } from '@/lib/server/http';
import { currentUser, requireUser } from '@/lib/server/auth';
import { q, storageMode } from '@/lib/server/db';
import { item } from '@/lib/server/items';
export const POST = route(async (req) => {
  limit(`ev:${ip(req)}`, 240, 60e3);
  const b = await body(req, z.object({ type: z.enum(['view', 'copy', 'download']), format: z.string().max(24).default(''), items: z.array(item).min(1).max(600) }));
  if (storageMode() === 'missing') return json({ ok: false, stored: false }); /* No database, nothing is counted. That is no error for a visitor who copies an icon. */
  const u = await currentUser();
  await q(`insert into events (user_id,type,kind,item_id,format) select $1,$2,k,i,$3 from unnest($4::text[],$5::text[]) as t(k,i)`, [u?.id ?? null, b.type, b.format, b.items.map((i) => i.kind), b.items.map((i) => i.id)]);
  return json({ ok: true });
});
/** Personal download history. */
export const GET = route(async () => { const u = await requireUser(); return json({ history: await q(`select type,kind,item_id as id,format,max(created_at) as at,count(*)::int as times from events where user_id=$1 and type in ('copy','download') group by 1,2,3,4 order by at desc limit 200`, [u.id]) }); });
