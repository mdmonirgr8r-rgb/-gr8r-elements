import { json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
export const GET = route(async () => { const u = await requireUser(), l = await (await col('connection_log')).find({ user_id: u.id }).sort({ created_at: -1, _id: -1 }).limit(50).toArray(), names = new Map((await (await col('connections')).find({ user_id: u.id }, { projection: { name: 1 } }).toArray()).map((c) => [c._id, c.name])); return json({ log: l.map((r) => ({ id: r._id, action: r.action, ok: r.ok, message: r.message, createdAt: r.created_at, name: (r.connection_id && names.get(r.connection_id)) || null })) }); });
