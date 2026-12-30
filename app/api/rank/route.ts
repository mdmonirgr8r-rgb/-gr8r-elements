import { json, route } from '@/lib/server/http';
import { GLYPH_MAP } from '@gr8rstudio/core';
import { col, storageMode, type Tables } from '@/lib/server/db';
/** Rankings come only from recorded events. An empty library, or a server without a database, returns empty lists. */
export const dynamic = 'force-dynamic';
export const GET = route(async () => {
  if (storageMode() === 'missing') return json({ downloaded: [], trending: [], popular: [], avatars: [] });
  type E = Tables['events']; const events = await col('events'), count = async (kind: string, types: E['type'][], since?: Date) => (await events.aggregate<{ _id: string; n: number }>([{ $match: { kind, type: { $in: types }, ...(since ? { created_at: { $gt: since } } : {}) } }, { $group: { _id: '$item_id', n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }, { $limit: 400 }]).toArray()).map((r) => ({ id: r._id, n: r.n }));
  const top = async (types: E['type'][], since?: Date) => (await count('icon', types, since)).filter((r) => GLYPH_MAP.has(r.id)).slice(0, 8); // an icon that left the library leaves the ranking
  const [downloaded, trending, popular, avatars] = await Promise.all([top(['download']), top(['copy', 'download'], new Date(Date.now() - 7 * 864e5)), top(['view']), count('avatar', ['copy', 'download'])]);
  return json({ downloaded, trending, popular, avatars });
});
