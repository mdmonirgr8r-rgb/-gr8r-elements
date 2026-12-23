import { createHash, randomInt } from 'node:crypto';
import { q } from './db';
import { HttpError } from './http';
/** The app's own sender, used for one thing: proving that an account address belongs to the person. Tests and campaigns go through the person's platform. */
const key = () => process.env.MAIL_RESEND_KEY ?? '', from = () => process.env.MAIL_FROM ?? '', at = () => process.env.SEND_BASE_RESEND ?? 'https://api.resend.com';
export const canVerify = () => !!key() && !!from();
const sha = (id: string, c: string) => createHash('sha256').update(`${id}:${c}`).digest('hex');
export const isVerified = async (id: string) => !!(await q<{ v: string | null }>('select verified_at as v from users where id = $1', [id]))[0]?.v;
export async function sendCode(u: { id: string; email: string }) {
  if (!canVerify()) throw new HttpError(503, 'Address checks are not set up on this server. Add MAIL_RESEND_KEY and MAIL_FROM.', 'not_configured'); const code = String(randomInt(1e5, 1e6));
  const r = await fetch(`${at()}/emails`, { method: 'POST', headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: from(), to: [u.email], subject: `${code} is your Gr8r Elements code`, text: `Enter ${code} in Gr8r Elements to confirm this address. It works for 15 minutes.\n\nIf you did not ask for it, ignore this email.` }), signal: AbortSignal.timeout(15e3) }).catch(() => null);
  if (!r?.ok) { console.error('[gr8r-mail]', r?.status ?? 'no answer'); throw new HttpError(502, 'The code could not be sent. Try again in a minute.', 'provider'); }
  await q(`insert into email_codes (user_id, hash, tries, expires_at) values ($1,$2,0, now() + interval '15 minutes') on conflict (user_id) do update set hash = excluded.hash, tries = 0, expires_at = excluded.expires_at`, [u.id, sha(u.id, code)]);
}
export async function checkCode(id: string, code: string) {
  const [c] = await q<{ hash: string; tries: number }>('update email_codes set tries = tries + 1 where user_id = $1 and expires_at > now() returning hash, tries', [id]); if (!c || c.tries > 6) throw new HttpError(400, 'That code is no longer valid. Ask for a new one.', 'expired'); if (c.hash !== sha(id, code)) throw new HttpError(400, 'That code is not right.', 'invalid');
  await q('update users set verified_at = now() where id = $1', [id]); await q('delete from email_codes where user_id = $1', [id]);
}
