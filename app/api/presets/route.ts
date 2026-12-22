import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ name: z.string().trim().min(1, 'Name the preset').max(60), data: z.record(z.string(), z.unknown()).refine((d) => JSON.stringify(d).length < 20_000, 'Preset is too large') })); const [p] = await q('insert into presets (user_id,name,data) values ($1,$2,$3::jsonb) returning id,name,data', [u.id, b.name, JSON.stringify(b.data)]); return json({ preset: p }, { status: 201 }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await q('delete from presets where id=$1 and user_id=$2', [b.id, u.id]); return json({ ok: true }); });
