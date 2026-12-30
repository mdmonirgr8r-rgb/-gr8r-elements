import { body, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, plain } from '@/lib/server/db';
import { libraryOf } from '@/lib/server/library';
import { libraryPatch } from '@/lib/email/library';
export const GET = route(async () => json({ library: await libraryOf((await requireUser()).id) }));
export const PATCH = route(async (req) => { const u = await requireUser(), p = await body(req, libraryPatch), sent = Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)); await (await col('email_library')).updateOne({ _id: u.id }, { $set: { ...Object.fromEntries(Object.entries(plain(sent)).map(([k, v]) => [`data.${k}`, v])), updated_at: new Date() } }, { upsert: true }); return json({ library: await libraryOf(u.id) }); });
