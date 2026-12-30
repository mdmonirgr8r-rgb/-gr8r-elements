import { PUBLIC_URL } from './origin';
import { cookies } from 'next/headers';
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { col, newId, rows, taken, tx, type Name, type Tables } from './db';
import { HttpError } from './http';
import { LIMITS, type Plan } from '../plans';
import { demoAccount, demoToken, demoTokenEnd, hasTestPro, testStage } from './testing';
const scrypt = promisify(_scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = 'lumora_session', DAYS = 30;
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export interface User { id: string; email: string; name: string; plan: Plan; created_at: string; stripe_customer: string | null; plan_until: string | null; testing?: boolean; temp_pass?: boolean; granted?: boolean }
const entitle = (u: User): User => (u.plan !== 'pro' && hasTestPro(u) ? { ...u, plan: 'pro', testing: true } : u);
/** Every stored person becomes a User here and nowhere else, so the plan is decided in one place and the password never travels. */
export const toUser = (r: Tables['users']): User => entitle({ id: r._id, email: r.email, name: r.name, plan: r.plan, created_at: r.created_at.toISOString(), stripe_customer: r.stripe_customer, plan_until: r.plan_until?.toISOString() ?? null, temp_pass: r.temp_pass, granted: r.test_access });
export const newPerson = () => ({ plan: 'free' as const, stripe_customer: null, plan_until: null, test_access: false, verified_at: null, created_at: new Date(), lock: 0 });
/** A password that was made for testing opens nothing outside of testing. */
export const blocked = (u: { temp_pass?: boolean }) => !!u.temp_pass && !testStage();
export async function hashPassword(p: string) { const s = randomBytes(16); return `${s.toString('hex')}:${(await scrypt(p, s, 64)).toString('hex')}`; }
export async function checkPassword(p: string, stored: string) { const [s, h] = stored.split(':'); return timingSafeEqual(await scrypt(p, Buffer.from(s, 'hex'), 64), Buffer.from(h, 'hex')); }
export async function startSession(userId: string, demo = false) {
  const token = demo ? demoToken(DAYS) : randomBytes(32).toString('base64url'), expires = new Date(Date.now() + DAYS * 864e5);
  await (await col('sessions')).updateOne({ _id: sha(token) }, { $set: { user_id: userId, expires_at: expires } }, { upsert: true });
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: PUBLIC_URL.startsWith('https'), path: '/', expires });
}
export async function endSession() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await (await col('sessions')).deleteOne({ _id: sha(t) }); c.delete(COOKIE); }
/** Makes the demo account when it is missing. One whose password was changed is left alone. */
export async function putDemo() { const d = demoAccount(); if (!d) return; const users = await col('users'); if (await users.findOne({ email: d.email, temp_pass: false })) return; await users.updateOne({ email: d.email, temp_pass: true }, { $set: { pass: await hashPassword(d.password) }, $setOnInsert: { _id: newId(), name: 'Demo Pro', ...newPerson() } }, { upsert: true }).catch((e) => { if (!taken(e)) throw e; }); }
/** Brings a signed demo login back after the test database was emptied. */
async function revive(token: string) { const end = demoTokenEnd(token); if (!end) return false; await putDemo(); const u = await (await col('users')).findOne({ email: demoAccount()!.email, temp_pass: true }); if (!u) return false; await (await col('sessions')).updateOne({ _id: sha(token) }, { $setOnInsert: { user_id: u._id, expires_at: end } }, { upsert: true }); return true; }
/** The database deletes old sessions about once a minute, so the time is checked here as well. */
async function sessionUser(token: string) { const s = await (await col('sessions')).findOne({ _id: sha(token), expires_at: { $gt: new Date() } }); return s && (await (await col('users')).findOne({ _id: s.user_id })); }
export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const u = (await sessionUser(t)) ?? (t.startsWith('demo.') && (await revive(t)) ? await sessionUser(t) : null);
  return u && !blocked(u) ? toUser(u) : null;
}
export async function requireUser() { const u = await currentUser(); if (!u) throw new HttpError(401, 'Sign in to do that.', 'signin'); return u; }
export const limits = (u: { plan: Plan } | null) => LIMITS[u?.plan ?? 'free'];
export const needPro = (what: string) => new HttpError(402, `${what} is part of Pro.`, 'upgrade');
export const publicUser = (u: User) => ({ id: u.id, email: u.email, name: u.name, plan: u.plan, createdAt: u.created_at, planUntil: u.plan_until, billing: !!u.stripe_customer, testing: !!u.testing, canTest: testStage() === 'local' && u.plan !== 'pro' });
/** API keys: only a hash is stored. Access ends the moment the owner's plan does. */
export async function keyUser(req: Request): Promise<User> {
  const k = /^Bearer\s+(lum_[\w-]{20,})$/i.exec(req.headers.get('authorization') ?? '')?.[1];
  if (!k) throw new HttpError(401, 'Send your key as "Authorization: Bearer lum_…".', 'unauthorized', { 'WWW-Authenticate': 'Bearer' });
  const own = await (await col('api_keys')).findOneAndUpdate({ hash: sha(k) }, { $set: { last_used_at: new Date() } }), u = own && (await (await col('users')).findOne({ _id: own.user_id }));
  if (!u || blocked(u)) throw new HttpError(401, 'That API key is not valid.', 'unauthorized', { 'WWW-Authenticate': 'Bearer' });
  const e = toUser(u); if (!limits(e).api) throw needPro('API access');
  return e;
}
/** Deletes a person and everything they made, all of it or nothing. What was counted stays, without a name. */
export const eraseUser = (id: string) => tx(async (session) => {
  const o = { session }, wipe = async (t: Name, f: Record<string, unknown>) => { await (await rows(t)).deleteMany(f, o); }, designs = (await (await col('email_designs')).find({ user_id: id }, { ...o, projection: { _id: 1 } }).toArray()).map((d) => d._id);
  for (const t of ['email_versions', 'email_comments', 'email_chats'] as const) await wipe(t, { design_id: { $in: designs } });
  for (const t of ['sessions', 'favorites', 'collections', 'presets', 'api_keys', 'email_designs', 'email_blocks', 'email_brands', 'email_assets', 'email_collections', 'email_comments', 'email_chats', 'email_tests', 'email_campaigns', 'connection_log', 'connections', 'ai_approvals', 'oauth_codes', 'oauth_tokens'] as const) await wipe(t, { user_id: id });
  for (const t of ['email_library', 'email_codes', 'users'] as const) await wipe(t, { _id: id });
  await (await col('events')).updateMany({ user_id: id }, { $set: { user_id: null } }, o);
});
