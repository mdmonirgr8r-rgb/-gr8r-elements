import { HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, isId } from '@/lib/server/db';
import { designRow, LIST } from '@/lib/server/email';
/** Brings a deleted email back from the trash, with its versions and comments. */
export const POST = route(async (_r, c) => { const u = await requireUser(), { id } = await c.params; const d = isId(id) ? await (await col('email_designs')).findOneAndUpdate({ _id: id, user_id: u.id, deleted_at: { $ne: null } }, { $set: { deleted_at: null, updated_at: new Date() } }, { returnDocument: 'after', projection: LIST }) : null; if (!d) throw new HttpError(404, 'That email is not in the trash any more.', 'missing'); return json({ design: designRow(d) }); });
