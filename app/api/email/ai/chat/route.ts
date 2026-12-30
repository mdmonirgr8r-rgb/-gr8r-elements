import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
import { ownDesign } from '@/lib/server/email';
export const GET = route(async (req) => { const u = await requireUser(), d = await ownDesign(u, new URL(req.url).searchParams.get('design') ?? ''); return json({ chat: (await (await col('email_chats')).find({ design_id: d.id }).sort({ created_at: -1, _id: -1 }).limit(60).toArray()).reverse().map((m) => ({ id: m._id, role: m.role, text: m.content, meta: m.meta })) }); });
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ design: z.uuid(), messages: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(20_000), meta: z.object({ notes: z.array(z.string().max(300)).max(60).optional(), model: z.string().max(200).optional() }).optional() })).min(1).max(4) })), d = await ownDesign(u, b.design); await (await col('email_chats')).insertMany(b.messages.map((m) => ({ _id: newId(), user_id: u.id, design_id: d.id, role: m.role, content: m.text, meta: m.meta ?? {}, created_at: new Date() }))); return json({ ok: true }, { status: 201 }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ design: z.uuid() })), d = await ownDesign(u, b.design); await (await col('email_chats')).deleteMany({ design_id: d.id }); return json({ ok: true }); });
