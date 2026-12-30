import { z } from 'zod';
import { body, ip, json, limit, route } from '@/lib/server/http';
import { currentUser, requireUser } from '@/lib/server/auth';
import { col, newId, storageMode } from '@/lib/server/db';
import { item } from '@/lib/server/items';
export const POST = route(async (req) => {
  limit(`ev:${ip(req)}`, 240, 60e3);
  const b = await body(req, z.object({ type: z.enum(['view', 'copy', 'download']), format: z.string().max(24).default(''), items: z.array(item).min(1).max(600) }));
  if (storageMode() === 'missing') return json({ ok: false, stored: false }); /* No database, nothing is counted. That is no error for a visitor who copies an icon. */
  const u = await currentUser();
  const at = new Date(); await (await col('events')).insertMany(b.items.map((i) => ({ _id: newId(), user_id: u?.id ?? null, type: b.type, kind: i.kind, item_id: i.id, format: b.format, created_at: at })), { ordered: false });
  return json({ ok: true });
});
/** Personal download history. */
export const GET = route(async () => {
  const u = await requireUser(), l = await (await col('events')).aggregate<{ _id: { type: string; kind: string; id: string; format: string }; at: Date; times: number }>([{ $match: { user_id: u.id, type: { $in: ['copy', 'download'] } } }, { $group: { _id: { type: '$type', kind: '$kind', id: '$item_id', format: '$format' }, at: { $max: '$created_at' }, times: { $sum: 1 } } }, { $sort: { at: -1 } }, { $limit: 200 }]).toArray();
  return json({ history: l.map((r) => ({ ...r._id, at: r.at, times: r.times })) });
});
