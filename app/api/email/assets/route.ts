import { z } from 'zod';
import { appUrl, body, HttpError, json, limit, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
import { EMAIL_LIMITS } from '@/lib/plans';
import { sniff } from '@/lib/email/image-size';
const MAX = 3 * 1024 * 1024, COLS = 'id, name, mime, w, h, size, created_at as "createdAt"';
const out = (r: Record<string, unknown>) => ({ ...r, src: `/api/email/assets/${r.id}` });
export const GET = route(async () => { const u = await requireUser(), l = await q(`select ${COLS} from email_assets where user_id = $1 order by created_at desc limit 500`, [u.id]); return json({ assets: l.map(out), used: l.reduce((n, a) => n + Number(a.size), 0), max: EMAIL_LIMITS[u.plan].storage }); });
/** Images in sent email have to stay reachable without signing in, so each one gets a public address that cannot be guessed. */
export const POST = route(async (req) => {
  const u = await requireUser(); limit(`asset:${u.id}`, 120, 3600e3); if (Number(req.headers.get('content-length') ?? 0) > MAX + 4096) throw new HttpError(413, 'Images can be up to 3 MB.', 'large');
  const f = (await req.formData().catch(() => { throw new HttpError(400, 'Send the image as a file.', 'invalid'); })).get('file'); if (!(f instanceof File)) throw new HttpError(400, 'Send the image as a file.', 'invalid'); if (f.size > MAX) throw new HttpError(413, 'Images can be up to 3 MB.', 'large');
  const bytes = new Uint8Array(await f.arrayBuffer()), i = sniff(bytes); if (!i || !i.w || !i.h || i.w > 8000 || i.h > 8000) throw new HttpError(415, 'Use a PNG, JPG, GIF or WebP image. SVG does not show in email.', 'invalid');
  const [{ used }] = await q<{ used: string }>('select coalesce(sum(size),0) as used from email_assets where user_id = $1', [u.id]); if (Number(used) + bytes.length > EMAIL_LIMITS[u.plan].storage) throw u.plan === 'free' ? needPro('More than 50 MB of images') : new HttpError(409, 'Your image storage is full. Delete images you no longer use.', 'limit');
  const [r] = await q(`insert into email_assets (user_id, name, mime, w, h, size, bytes) values ($1,$2,$3,$4,$5,$6,$7) returning ${COLS}`, [u.id, f.name.replace(/[^\w. -]/g, '').slice(0, 80) || 'image', i.mime, i.w, i.h, bytes.length, bytes]); return json({ asset: out(r), url: `${appUrl(req)}/api/email/assets/${r.id}` }, { status: 201 });
});
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await q('delete from email_assets where id = $1 and user_id = $2', [b.id, u.id]); return json({ ok: true }); });
