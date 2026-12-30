import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { keepVersion, ownDesign, parse, saveDesign } from '@/lib/server/email';
export const GET = route(async (req, c) => {
  const u = await requireUser(), d = await ownDesign(u, (await c.params).id), one = new URL(req.url).searchParams.get('v'), versions = await col('email_versions');
  if (one) { const v = await versions.findOne({ _id: z.uuid().parse(one), design_id: d.id }); if (!v) throw new HttpError(404, 'That version is gone.', 'missing'); return json({ version: { id: v._id, label: v.label, doc: v.doc, createdAt: v.created_at } }); }
  return json({ versions: await versions.aggregate([{ $match: { design_id: d.id } }, { $sort: { design_id: 1, created_at: -1, _id: -1 } }, { $project: { _id: 0, id: '$_id', label: 1, createdAt: '$created_at', subject: '$doc.subject', sections: { $size: '$doc.sections' } } }]).toArray() });
});
/** Restoring keeps the current state as a version first, so nothing is lost either way. */
export const POST = route(async (req, c) => {
  const u = await requireUser(), d = await ownDesign(u, (await c.params).id), b = await body(req, z.object({ restore: z.uuid() })); const v = await (await col('email_versions')).findOne({ _id: b.restore, design_id: d.id }); if (!v) throw new HttpError(404, 'That version is gone.', 'missing');
  const doc = parse(v.doc); await keepVersion(d.id, 'Before restoring', d.doc); const s = await saveDesign(u, d.id, { doc }); return json({ design: { ...d, ...s, doc } });
});
