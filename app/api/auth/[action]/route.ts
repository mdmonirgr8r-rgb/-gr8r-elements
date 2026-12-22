import { z } from 'zod';
import { body, HttpError, ip, json, limit, route } from '@/lib/server/http';
import { checkPassword, currentUser, endSession, hashPassword, publicUser, requireUser, startSession, type User } from '@/lib/server/auth';
import { q } from '@/lib/server/db';
type C = { params: Promise<{ action: string }> };
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')), password = z.string().min(8, 'Use at least 8 characters').max(200), name = z.string().trim().min(1, 'Enter your name').max(80);
const COLS = 'id,email,name,plan,created_at,stripe_customer,plan_until';
export const GET = route<C>(async (_r, { params }) => { if ((await params).action !== 'me') throw new HttpError(404, 'Not found.'); const u = await currentUser(); return json({ user: u && publicUser(u) }); });
export const POST = route<C>(async (req, { params }) => {
  switch ((await params).action) {
    case 'register': {
      limit(`reg:${ip(req)}`, 10, 3600e3);
      const b = await body(req, z.object({ email, password, name }));
      const [u] = await q<User>(`insert into users (email,name,pass) values ($1,$2,$3) on conflict (email) do nothing returning ${COLS}`, [b.email, b.name, await hashPassword(b.password)]);
      if (!u) throw new HttpError(409, 'That email already has an account. Sign in instead.', 'exists');
      await startSession(u.id); return json({ user: publicUser(u) }, { status: 201 });
    }
    case 'login': {
      const b = await body(req, z.object({ email, password: z.string().max(200) }));
      limit(`login:${ip(req)}:${b.email}`, 8, 600e3);
      const [u] = await q<User & { pass: string }>(`select ${COLS},pass from users where email = $1`, [b.email]);
      // Hash either way so response time does not reveal which emails exist.
      const ok = u ? await checkPassword(b.password, u.pass) : (await hashPassword(b.password), false);
      if (!ok) throw new HttpError(401, 'Email or password is incorrect.', 'credentials');
      await startSession(u.id); return json({ user: publicUser(u) });
    }
    case 'logout': await endSession(); return json({ ok: true });
    case 'profile': { const u = await requireUser(), b = await body(req, z.object({ name })); const [n] = await q<User>(`update users set name = $2 where id = $1 returning ${COLS}`, [u.id, b.name]); return json({ user: publicUser(n) }); }
    case 'password': {
      const u = await requireUser(); limit(`pw:${u.id}`, 8, 600e3);
      const b = await body(req, z.object({ current: z.string().max(200), password })), [r] = await q<{ pass: string }>('select pass from users where id = $1', [u.id]);
      if (!(await checkPassword(b.current, r.pass))) throw new HttpError(403, 'Your current password is incorrect.', 'credentials');
      await q('update users set pass = $2 where id = $1', [u.id, await hashPassword(b.password)]); await q('delete from sessions where user_id = $1', [u.id]); await startSession(u.id); return json({ ok: true });
    }
    case 'delete': {
      const u = await requireUser(); limit(`pw:${u.id}`, 8, 600e3); const b = await body(req, z.object({ password: z.string().max(200) })), [r] = await q<{ pass: string }>('select pass from users where id = $1', [u.id]);
      if (!(await checkPassword(b.password, r.pass))) throw new HttpError(403, 'Your password is incorrect.', 'credentials');
      if (u.plan === 'pro' && u.stripe_customer) throw new HttpError(409, 'Cancel your subscription first, then delete the account.', 'subscribed');
      await endSession(); await q('delete from users where id = $1', [u.id]); return json({ ok: true });
    }
  }
  throw new HttpError(404, 'Not found.');
});
