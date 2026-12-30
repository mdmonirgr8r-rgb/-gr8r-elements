import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { col, newId, plain, tx, type Tables } from '@/lib/server/db';
import { EMAIL_LIMITS } from '@/lib/plans';
import { brandSchema } from '@/lib/email/brand';
const out = (r: Tables['email_brands']) => ({ id: r._id, name: r.name, data: r.data, active: r.active, updatedAt: r.updated_at });
export const GET = route(async () => { const u = await requireUser(); return json({ brands: (await (await col('email_brands')).find({ user_id: u.id }).sort({ active: -1, updated_at: -1 }).toArray()).map(out) }); });
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ data: brandSchema })), max = EMAIL_LIMITS[u.plan].kits, brands = await col('email_brands'), n = await brands.countDocuments({ user_id: u.id });
  if (n >= max) throw u.plan === 'free' ? needPro('More than one brand kit') : new HttpError(409, `You have ${max} brand kits. Delete one first.`, 'limit');
  const now = new Date(), r = { _id: newId(), user_id: u.id, name: b.data.name, data: plain(b.data), active: n === 0, created_at: now, updated_at: now }; await brands.insertOne(r); return json({ brand: out(r) }, { status: 201 });
});
export const PATCH = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), data: brandSchema.optional(), active: z.literal(true).optional() })), brands = await col('email_brands');
  const r = await tx(async (session) => {
    if (b.active) await brands.updateMany({ user_id: u.id, _id: { $ne: b.id }, active: true }, { $set: { active: false } }, { session }); const set = { ...(b.active ? { active: true } : {}), ...(b.data ? { name: b.data.name, data: plain(b.data), updated_at: new Date() } : {}) }, own = { _id: b.id, user_id: u.id };
    const x = Object.keys(set).length ? await brands.findOneAndUpdate(own, { $set: set }, { session, returnDocument: 'after' }) : await brands.findOne(own, { session }); if (!x) throw new HttpError(404, 'That brand kit does not exist.', 'missing'); return x;
  }); return json({ brand: out(r) });
});
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })), brands = await col('email_brands'), cols = await col('email_collections'); await tx(async (session) => { const r = await brands.findOneAndDelete({ _id: b.id, user_id: u.id }, { session }); if (!r) return; await cols.updateMany({ user_id: u.id, brand_id: b.id }, { $set: { brand_id: null } }, { session }); if (r.active) await brands.findOneAndUpdate({ user_id: u.id }, { $set: { active: true } }, { session, sort: { updated_at: -1 } }); }); return json({ ok: true }); });
