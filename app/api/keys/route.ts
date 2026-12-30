import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { limits, needPro, requireUser, sha } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
export const GET = route(async () => { const u = await requireUser(); return json({ keys: (await (await col('api_keys')).find({ user_id: u.id }).sort({ created_at: -1 }).toArray()).map((k) => ({ id: k._id, name: k.name, prefix: k.prefix, createdAt: k.created_at, lastUsedAt: k.last_used_at })) }); });
export const POST = route(async (req) => {
  const u = await requireUser(); if (!limits(u).api) throw needPro('API and MCP access');
  const b = await body(req, z.object({ name: z.string().trim().min(1, 'Name the key').max(60) }));
  const keys = await col('api_keys'); if ((await keys.countDocuments({ user_id: u.id })) >= 10) throw new HttpError(409, 'You already have 10 keys. Delete one first.', 'limit');
  const key = `lum_${randomBytes(24).toString('base64url')}`;
  const k = { _id: newId(), user_id: u.id, name: b.name, prefix: key.slice(0, 9), hash: sha(key), created_at: new Date(), last_used_at: null }; await keys.insertOne(k);
  return json({ key, record: { id: k._id, name: k.name, prefix: k.prefix, createdAt: k.created_at } }, { status: 201 });
});
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await (await col('api_keys')).deleteOne({ _id: b.id, user_id: u.id }); return json({ ok: true }); });
