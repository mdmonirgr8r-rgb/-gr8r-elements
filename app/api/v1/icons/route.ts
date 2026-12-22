import { z } from 'zod';
import { searchGlyphs, STYLES } from '@gr8rstudio/core';
import { keyUser } from '@/lib/server/auth';
import { json, limit, route } from '@/lib/server/http';
import { dbIcons } from '@/lib/server/db';
export const GET = route(async (req) => {
  const u = await keyUser(req), r = limit(`api:${u.id}`, 120, 60e3);
  const p = z.object({ query: z.string().max(120).default(''), category: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(2000).default(50), offset: z.coerce.number().int().min(0).default(0), fields: z.enum(['basic', 'all']).default('basic') }).parse(Object.fromEntries(new URL(req.url).searchParams));
  const hits = searchGlyphs(await dbIcons(), p.query, { category: p.category });
  return json({ total: hits.length, styles: STYLES, icons: hits.slice(p.offset, p.offset + p.limit).map((g) => (p.fields === 'all' ? g : { id: g.id, name: g.name, category: g.category, tags: g.tags, version: g.version })) }, { headers: { 'X-RateLimit-Limit': String(r.limit), 'X-RateLimit-Remaining': String(r.remaining), 'X-RateLimit-Reset': String(r.reset) } });
});
