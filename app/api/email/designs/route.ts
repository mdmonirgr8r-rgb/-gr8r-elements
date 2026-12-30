import { z } from 'zod';
import { body, json, limit, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { createDesign, designRow, docSchema, LIST, nameSchema, purge } from '@/lib/server/email';
export const GET = route(async (req) => {
  const u = await requireUser(), c = await col('email_designs'), o = { projection: LIST } as const; if (new URL(req.url).searchParams.get('trash') === null) return json({ designs: (await c.find({ user_id: u.id, deleted_at: null }, o).sort({ updated_at: -1 }).limit(1000).toArray()).map(designRow) });
  await purge({ user_id: u.id, deleted_at: { $lt: new Date(Date.now() - 30 * 864e5) } }); return json({ designs: (await c.find({ user_id: u.id, deleted_at: { $ne: null } }, o).sort({ deleted_at: -1 }).limit(500).toArray()).map((d) => ({ ...designRow(d), deletedAt: d.deleted_at })) });
});
export const POST = route(async (req) => { const u = await requireUser(); limit(`design:${u.id}`, 120, 3600e3); const b = await body(req, z.object({ name: nameSchema.optional(), doc: docSchema.optional(), template: z.string().max(60).optional(), from: z.string().max(60).optional(), collection: z.string().trim().max(60).optional(), kind: z.enum(['design', 'template']).optional() })); return json({ design: await createDesign(u, b) }, { status: 201 }); });
