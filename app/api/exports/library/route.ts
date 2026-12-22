import { strToU8, zipSync } from 'fflate';
import { z } from 'zod';
import { generate, STYLES } from '@gr8rstudio/core';
import { limits, needPro, requireUser } from '@/lib/server/auth';
import { limit, route } from '@/lib/server/http';
import { dbIcons } from '@/lib/server/db';
/** Whole library in one style, generated on the server so the entitlement cannot be bypassed. */
export const GET = route(async (req) => {
  const u = await requireUser(); if (!limits(u).archive) throw needPro('The full library archive');
  limit(`lib:${u.id}`, 20, 3600e3);
  const p = z.object({ style: z.enum(STYLES).default('line'), format: z.enum(['svg', 'tsx']).default('svg') }).parse(Object.fromEntries(new URL(req.url).searchParams));
  const files: Record<string, Uint8Array> = {};
  for (const g of await dbIcons()) files[`${g.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/${g.id}.${p.format}`] = strToU8(generate(g, p.format, { style: p.style }));
  return new Response(zipSync(files, { level: 6 }) as BodyInit, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="gr8r-${p.style}-${p.format}.zip"` } });
});
