import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId, tx, type Session, type Tables } from '@/lib/server/db';
const out = (r: Tables['email_collections']) => ({ id: r._id, name: r.name, brandId: r.brand_id, createdAt: r.created_at, updatedAt: r.updated_at }), name = z.string().trim().min(1, 'Name the collection').max(60), brand = z.uuid().nullable();
const mine = async (u: { id: string }, id: string | null | undefined) => { if (id && !(await (await col('email_brands')).findOne({ _id: id, user_id: u.id }, { projection: { _id: 1 } }))) throw new HttpError(404, 'That brand kit does not exist.', 'missing'); };
export const GET = route(async () => { const u = await requireUser(); return json({ collections: (await (await col('email_collections')).find({ user_id: u.id }).sort({ updated_at: -1 }).toArray()).map(out) }); });
/** The collection and the emails that go into it are saved together. */
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ name, brandId: brand.optional(), designs: z.array(z.uuid()).max(500).default([]) })); await mine(u, b.brandId); const cols = await col('email_collections'), designs = await col('email_designs'); if ((await cols.countDocuments({ user_id: u.id })) >= 300) throw new HttpError(409, 'You have 300 collections. Remove some first.', 'limit');
  const c = await tx(async (session) => { const now = new Date(), r = await cols.findOneAndUpdate({ user_id: u.id, name: b.name }, { $set: { updated_at: now, ...(b.brandId ? { brand_id: b.brandId } : {}) }, $setOnInsert: { _id: newId(), created_at: now, ...(b.brandId ? {} : { brand_id: null }) } }, { session, upsert: true, returnDocument: 'after' }); if (b.designs.length) await designs.updateMany({ user_id: u.id, _id: { $in: b.designs } }, { $set: { collection: b.name } }, { session }); return r!; }); return json({ collection: out(c) }, { status: 201 });
});
/** Moves the emails and images of one collection to another name. */
const refile = async (user: string, from: string, to: string, session: Session) => { await (await col('email_designs')).updateMany({ user_id: user, collection: from }, { $set: { collection: to } }, { session }); await (await col('email_assets')).updateMany({ user_id: user, collection: from }, { $set: { collection: to } }, { session }); };
/** A new name reaches every email and image in the collection, or none of them. */
export const PATCH = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), name: name.optional(), brandId: brand.optional() })); await mine(u, b.brandId);
  const cols = await col('email_collections'), own = { _id: b.id, user_id: u.id }; return json({ collection: await tx(async (session) => {
    const was = await cols.findOne(own, { session }); if (!was) throw new HttpError(404, 'That collection does not exist.', 'missing');
    if (b.name && b.name !== was.name) { if (await cols.findOne({ user_id: u.id, name: b.name }, { session })) throw new HttpError(409, 'You already have a collection with that name.', 'taken'); await refile(u.id, was.name, b.name, session); }
    return out((await cols.findOneAndUpdate(own, { $set: { ...(b.name ? { name: b.name } : {}), ...(b.brandId !== undefined ? { brand_id: b.brandId } : {}), updated_at: new Date() } }, { session, returnDocument: 'after' }))!);
  }) });
});
/** Removes the folder. What was in it stays. */
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); const cols = await col('email_collections'); await tx(async (session) => { const r = await cols.findOneAndDelete({ _id: b.id, user_id: u.id }, { session }); if (r) await refile(u.id, r.name, '', session); }); return json({ ok: true }); });
