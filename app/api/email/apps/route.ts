import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
/** AI apps that signed in to Email Studio. Removing one ends its access at once. */
export const GET = route(async () => { const u = await requireUser(), l = await (await col('oauth_tokens')).aggregate<{ _id: string; since: Date }>([{ $match: { user_id: u.id, expires_at: { $gt: new Date() } } }, { $group: { _id: '$client_id', since: { $max: '$created_at' } } }]).toArray(), names = new Map((await (await col('oauth_clients')).find({ _id: { $in: l.map((t) => t._id) } }).toArray()).map((c) => [c._id, c.name])); return json({ apps: l.filter((t) => names.has(t._id)).map((t) => ({ id: t._id, name: names.get(t._id)!, since: t.since })).sort((a, b) => a.name.localeCompare(b.name)) }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await (await col('oauth_tokens')).deleteMany({ client_id: b.id, user_id: u.id }); return json({ ok: true }); });
