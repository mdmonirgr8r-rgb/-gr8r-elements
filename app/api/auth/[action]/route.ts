import { z } from 'zod';
import { body, HttpError, ip, json, limit, route } from '@/lib/server/http';
import { blocked, checkPassword, currentUser, endSession, eraseUser, hashPassword, newPerson, publicUser, putDemo, requireUser, startSession, toUser } from '@/lib/server/auth';
import { col, newId, taken, type Tables } from '@/lib/server/db';
import { demoAccount, isDemoPassword, testStage } from '@/lib/server/testing';
type C = { params: Promise<{ action: string }> };
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')), password = z.string().min(8, 'Use at least 8 characters').max(200), name = z.string().trim().min(1, 'Enter your name').max(80);
export const GET = route<C>(async (_r, { params }) => { if ((await params).action !== 'me') throw new HttpError(404, 'Not found.'); const u = await currentUser(); return json({ user: u && publicUser(u) }); });
export const POST = route<C>(async (req, { params }) => {
  switch ((await params).action) {
    case 'register': {
      limit(`reg:${ip(req)}`, 10, 3600e3);
      const b = await body(req, z.object({ email, password, name })); if (b.email === demoAccount()?.email) throw new HttpError(409, 'That email already has an account. Sign in instead.', 'exists');
      const u: Tables['users'] = { _id: newId(), email: b.email, name: b.name, pass: await hashPassword(b.password), temp_pass: false, ...newPerson() };
      await (await col('users')).insertOne(u).catch((e) => { throw taken(e) ? new HttpError(409, 'That email already has an account. Sign in instead.', 'exists') : e; });
      await startSession(u._id); return json({ user: publicUser(toUser(u)) }, { status: 201 });
    }
    case 'login': {
      const b = await body(req, z.object({ email, password: z.string().max(200) }));
      limit(`login:${ip(req)}:${b.email}`, 8, 600e3);
      const demo = demoAccount(); // Made on its first sign in, so nothing has to open the database from outside.
      if (demo && b.email === demo.email && isDemoPassword(b.password)) await putDemo();
      const u = await (await col('users')).findOne({ email: b.email });
      // Hash either way so response time does not reveal which emails exist.
      const ok = u ? await checkPassword(b.password, u.pass) : (await hashPassword(b.password), false);
      if (!u || !ok) throw new HttpError(401, 'Email or password is incorrect.', 'credentials');
      if (blocked(u)) throw new HttpError(403, 'This password was made for testing. Change it in the test environment before you use the account here.', 'temporary');
      await startSession(u._id, !!demo && b.email === demo.email && u.temp_pass); return json({ user: publicUser(toUser(u)) });
    }
    case 'logout': await endSession(); return json({ ok: true });
    case 'profile': { const u = await requireUser(), b = await body(req, z.object({ name })); const n = await (await col('users')).findOneAndUpdate({ _id: u.id }, { $set: { name: b.name } }, { returnDocument: 'after' }); return json({ user: publicUser(toUser(n!)) }); }
    /* Marks the signed in account as the owner's test account. Only a server on this computer answers. */
    case 'test-pro': {
      const u = await requireUser(), b = await body(req, z.object({ on: z.boolean() })), host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').replace(/:\d+$/, '');
      if (testStage() !== 'local' || !['localhost', '127.0.0.1', '[::1]'].includes(host)) throw new HttpError(404, 'Not found.');
      await (await col('users')).updateOne({ _id: u.id }, { $set: { test_access: b.on } }); return json({ user: publicUser((await currentUser())!) });
    }
    case 'password': {
      const u = await requireUser(); limit(`pw:${u.id}`, 8, 600e3);
      const b = await body(req, z.object({ current: z.string().max(200), password })), users = await col('users'), r = (await users.findOne({ _id: u.id }))!;
      if (!(await checkPassword(b.current, r.pass))) throw new HttpError(403, 'Your current password is incorrect.', 'credentials');
      await users.updateOne({ _id: u.id }, { $set: { pass: await hashPassword(b.password), temp_pass: false } }); await (await col('sessions')).deleteMany({ user_id: u.id }); await startSession(u.id); return json({ ok: true });
    }
    case 'delete': {
      const u = await requireUser(); limit(`pw:${u.id}`, 8, 600e3); const b = await body(req, z.object({ password: z.string().max(200) })), r = (await (await col('users')).findOne({ _id: u.id }))!;
      if (!(await checkPassword(b.password, r.pass))) throw new HttpError(403, 'Your password is incorrect.', 'credentials');
      if (u.plan === 'pro' && u.stripe_customer) throw new HttpError(409, 'Cancel your subscription first, then delete the account.', 'subscribed');
      await eraseUser(u.id); await endSession(); return json({ ok: true });
    }
  }
  throw new HttpError(404, 'Not found.');
});
