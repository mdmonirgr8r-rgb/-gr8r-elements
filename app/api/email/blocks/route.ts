import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
import { nameSchema, parse } from '@/lib/server/email';
import { EMAIL_LIMITS } from '@/lib/plans';
import { blankDoc, section, type Section } from '@/lib/email/schema';
/** Saved blocks are stored as whole sections, checked the same way as a document. */
const sections = z.array(section).min(1).max(20).transform((s) => parse({ ...blankDoc(), sections: s }).sections as Section[]);
export const GET = route(async () => { const u = await requireUser(); return json({ blocks: await q('select id, name, data, created_at as "createdAt" from email_blocks where user_id = $1 order by created_at desc', [u.id]) }); });
export const POST = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ name: nameSchema, sections })), max = EMAIL_LIMITS[u.plan].blocks, [{ n }] = await q<{ n: number }>('select count(*)::int as n from email_blocks where user_id = $1', [u.id]); if (n >= max) throw u.plan === 'free' ? needPro(`More than ${max} saved blocks`) : new HttpError(409, `You have ${max} saved blocks. Delete some first.`, 'limit'); const [r] = await q('insert into email_blocks (user_id, name, data) values ($1,$2,$3::jsonb) returning id, name, data, created_at as "createdAt"', [u.id, b.name, JSON.stringify(b.sections)]); return json({ block: r }, { status: 201 }); });
export const PATCH = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid(), name: nameSchema })); const [r] = await q('update email_blocks set name = $3 where id = $1 and user_id = $2 returning id', [b.id, u.id, b.name]); if (!r) throw new HttpError(404, 'That block does not exist.', 'missing'); return json({ ok: true }); });
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await q('delete from email_blocks where id = $1 and user_id = $2', [b.id, u.id]); return json({ ok: true }); });
