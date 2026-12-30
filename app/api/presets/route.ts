import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ name: z.string().trim().min(1, 'Name the preset').max(60), data: z.record(z.string(), z.unknown()).refine((d) => JSON.stringify(d).length < 20_000, 'Preset is too large') })); const id = newId(); await (await col('presets')).insertOne({ _id: id, user_id: u.id, name: b.name, data: JSON.stringify(b.data), created_at: new Date() }); return json({ preset: { id, name: b.name, data: b.data } }, { status: 201 }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await (await col('presets')).deleteOne({ _id: b.id, user_id: u.id }); return json({ ok: true }); });
