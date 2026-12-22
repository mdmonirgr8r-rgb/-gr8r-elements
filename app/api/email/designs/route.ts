import { z } from 'zod';
import { body, json, limit, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
import { COLS, createDesign, docSchema, nameSchema } from '@/lib/server/email';
export const GET = route(async () => { const u = await requireUser(); return json({ designs: await q(`select ${COLS} from email_designs where user_id = $1 order by updated_at desc limit 1000`, [u.id]) }); });
export const POST = route(async (req) => { const u = await requireUser(); limit(`design:${u.id}`, 120, 3600e3); const b = await body(req, z.object({ name: nameSchema.optional(), doc: docSchema.optional(), template: z.string().max(60).optional(), from: z.string().max(60).optional(), kind: z.enum(['design', 'template']).optional() })); return json({ design: await createDesign(u, b) }, { status: 201 }); });
