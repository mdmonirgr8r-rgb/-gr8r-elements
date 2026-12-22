import { json, route } from '@/lib/server/http';
import { q } from '@/lib/server/db';
/** Rankings come only from recorded events. An empty library returns empty lists. */
export const dynamic = 'force-dynamic';
export const GET = route(async () => {
  const top = (where: string) => q(`select e.item_id as id, count(*)::int as n from events e join icons i on i.id = e.item_id where e.kind='icon' and ${where} group by 1 order by n desc, 1 limit 8`);
  const [downloaded, trending, popular] = await Promise.all([top(`type='download'`), top(`type in ('copy','download') and created_at > now() - interval '7 days'`), top(`type='view'`)]);
  return json({ downloaded, trending, popular });
});
