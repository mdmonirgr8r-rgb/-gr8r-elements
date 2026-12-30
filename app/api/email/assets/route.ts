import { randomUUID } from 'node:crypto';
import { Binary } from 'mongodb';
import { z } from 'zod';
import { appUrl, body, HttpError, json, limit, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { col, plain, type Tables } from '@/lib/server/db';
import { usesOf } from '@/lib/server/email';
import { dropFile, putFile } from '@/lib/server/files';
import { EMAIL_LIMITS } from '@/lib/plans';
import { sniff } from '@/lib/email/image-size';
const MAX = 3 * 1024 * 1024, NO_FILE = { bytes: 0 } as const;
const out = (r: Omit<Tables['email_assets'], 'bytes'>) => ({ id: r._id, name: r.name, mime: r.mime, w: r.w, h: r.h, size: r.size, folder: r.folder, alt: r.alt, collection: r.collection, url: r.url, createdAt: r.created_at, src: `/api/email/assets/${r._id}` });
/** `?used=<id>` answers where one image is used. */
export const GET = route(async (req) => { const u = await requireUser(), used = new URL(req.url).searchParams.get('used'); if (used) return json({ uses: await usesOf(u, z.uuid().parse(used)) }); const l = await (await col('email_assets')).find({ user_id: u.id }, { projection: NO_FILE }).sort({ created_at: -1, _id: -1 }).limit(500).toArray(); return json({ assets: l.map(out), used: l.reduce((n, a) => n + a.size, 0), max: EMAIL_LIMITS[u.plan].storage }); });
/** Images in sent email have to stay reachable without signing in, so each one gets a public address that cannot be guessed. */
export const POST = route(async (req) => {
  const u = await requireUser(); limit(`asset:${u.id}`, 120, 3600e3); if (Number(req.headers.get('content-length') ?? 0) > MAX + 4096) throw new HttpError(413, 'Images can be up to 3 MB.', 'large');
  const b = await req.formData().catch(() => { throw new HttpError(400, 'Send the image as a file.', 'invalid'); }), f = b.get('file'), folder = z.string().trim().max(60).catch('').parse(b.get('folder') ?? ''); if (!(f instanceof File)) throw new HttpError(400, 'Send the image as a file.', 'invalid'); if (f.size > MAX) throw new HttpError(413, 'Images can be up to 3 MB.', 'large');
  const bytes = new Uint8Array(await f.arrayBuffer()), i = sniff(bytes); if (!i || !i.w || !i.h || i.w > 8000 || i.h > 8000) throw new HttpError(415, 'Use a PNG, JPG, GIF or WebP image. SVG does not show in email.', 'invalid');
  const assets = await col('email_assets'), [sum] = await assets.aggregate<{ used: number }>([{ $match: { user_id: u.id } }, { $group: { _id: null, used: { $sum: '$size' } } }]).toArray(); if ((sum?.used ?? 0) + bytes.length > EMAIL_LIMITS[u.plan].storage) throw u.plan === 'free' ? needPro('More than 50 MB of images') : new HttpError(409, 'Your image storage is full. Delete images you no longer use.', 'limit');
  const id = randomUUID(), file = await putFile(`email/${id}.${i.mime.split('/')[1].replace('jpeg', 'jpg')}`, bytes, i.mime);
  try { const r: Tables['email_assets'] = { _id: id, user_id: u.id, name: f.name.replace(/[^\w. -]/g, '').slice(0, 80) || 'image', mime: i.mime, w: i.w, h: i.h, size: bytes.length, bytes: file.store === 'db' ? new Binary(bytes) : null, store: file.store, key: file.key, url: file.url, folder, alt: '', collection: '', created_at: new Date() }; await assets.insertOne(r); return json({ asset: out(r), url: r.url ?? `${appUrl(req)}/api/email/assets/${id}` }, { status: 201 }); }
  catch (e) { await dropFile(file).catch(() => { /* an orphan file is harmless */ }); throw e; }
});
export const PATCH = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), name: z.string().trim().min(1, 'Give it a name').max(80).optional(), folder: z.string().trim().max(60).optional(), alt: z.string().trim().max(400).optional(), collection: z.string().trim().max(60).optional() }));
  const { id, ...rest } = b, set = plain(rest), assets = await col('email_assets'), own = { _id: id, user_id: u.id }, o = { projection: NO_FILE } as const, r = Object.keys(set).length ? await assets.findOneAndUpdate(own, { $set: set }, { ...o, returnDocument: 'after' }) : await assets.findOne(own, o); if (!r) throw new HttpError(404, 'That image does not exist.', 'missing'); return json({ asset: out(r) });
});
/** An image that is still used is only deleted when the person says so a second time. */
export const DELETE = route(async (req) => {
  const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), force: z.boolean().default(false) })); if (!b.force) { const l = await usesOf(u, b.id); if (l.length) throw new HttpError(409, `This image is used in ${l.slice(0, 3).map((x) => `“${x.name}”`).join(', ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}.`, 'used'); }
  const r = await (await col('email_assets')).findOneAndDelete({ _id: b.id, user_id: u.id }, { projection: NO_FILE }); if (r) await dropFile(r).catch(() => { /* the row is gone, the orphan file is logged */ }); return json({ ok: true });
});
