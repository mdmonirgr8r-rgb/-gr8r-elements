import { PUBLIC_URL } from './origin';
import { cookies } from 'next/headers';
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { q } from './db';
import { HttpError } from './http';
import { LIMITS, type Plan } from '../plans';
const scrypt = promisify(_scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = 'lumora_session', DAYS = 30;
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export interface User { id: string; email: string; name: string; plan: Plan; created_at: string; stripe_customer: string | null; plan_until: string | null }
const COLS = 'u.id,u.email,u.name,u.plan,u.created_at,u.stripe_customer,u.plan_until';
export async function hashPassword(p: string) { const s = randomBytes(16); return `${s.toString('hex')}:${(await scrypt(p, s, 64)).toString('hex')}`; }
export async function checkPassword(p: string, stored: string) { const [s, h] = stored.split(':'); return timingSafeEqual(await scrypt(p, Buffer.from(s, 'hex'), 64), Buffer.from(h, 'hex')); }
export async function startSession(userId: string) {
  const token = randomBytes(32).toString('base64url'), expires = new Date(Date.now() + DAYS * 864e5);
  await q('insert into sessions values ($1,$2,$3)', [sha(token), userId, expires]);
  await q('delete from sessions where expires_at < now()');
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: PUBLIC_URL.startsWith('https'), path: '/', expires });
}
export async function endSession() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await q('delete from sessions where token_hash = $1', [sha(t)]); c.delete(COOKIE); }
export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const [u] = await q<User>(`select ${COLS} from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()`, [sha(t)]);
  return u ?? null;
}
export async function requireUser() { const u = await currentUser(); if (!u) throw new HttpError(401, 'Sign in to do that.', 'signin'); return u; }
export const limits = (u: { plan: Plan } | null) => LIMITS[u?.plan ?? 'free'];
export const needPro = (what: string) => new HttpError(402, `${what} is part of Pro.`, 'upgrade');
export const publicUser = (u: User) => ({ id: u.id, email: u.email, name: u.name, plan: u.plan, createdAt: u.created_at, planUntil: u.plan_until, billing: !!u.stripe_customer });
/** API keys: only a hash is stored. Access ends the moment the owner's plan does. */
export async function keyUser(req: Request): Promise<User> {
  const k = /^Bearer\s+(lum_[\w-]{20,})$/i.exec(req.headers.get('authorization') ?? '')?.[1];
  if (!k) throw new HttpError(401, 'Send your key as "Authorization: Bearer lum_…".', 'unauthorized', { 'WWW-Authenticate': 'Bearer' });
  const [u] = await q<User>(`update api_keys k set last_used_at = now() from users u where k.hash = $1 and u.id = k.user_id returning ${COLS}`, [sha(k)]);
  if (!u) throw new HttpError(401, 'That API key is not valid.', 'unauthorized', { 'WWW-Authenticate': 'Bearer' });
  if (!limits(u).api) throw needPro('API access');
  return u;
}
