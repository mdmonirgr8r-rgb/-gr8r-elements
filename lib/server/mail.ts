import { createHash, randomInt } from 'node:crypto';
import type { EmailDoc } from '@/lib/email/schema';
import { col, lockUser, newId, tx, type Session, type Tables } from './db';
import { HttpError } from './http';
import { ADAPTERS } from './send';
/** The sender of Gr8r itself. It does two things: it proves that an account address belongs to the person, and it sends that person a test of their own email. Campaigns never go through it. */
const provider = (): 'resend' | 'brevo' => (process.env.MAIL_PROVIDER === 'brevo' ? 'brevo' : 'resend'), key = () => process.env.MAIL_KEY || (provider() === 'resend' ? process.env.MAIL_RESEND_KEY : '') || '', from = () => { const v = (process.env.MAIL_FROM ?? '').trim(), m = /^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/.exec(v); return m ? { name: m[1].replace(/^"|"$/g, '') || 'Gr8r Elements', email: m[2] } : /^\S+@\S+\.\S+$/.test(v) ? { name: 'Gr8r Elements', email: v } : null; };
export const canVerify = () => !!key() && !!from();
const NOT_SET = 'Test emails from Gr8r are not set up on this server. The site owner has to add a sending key and a verified sender address (MAIL_KEY and MAIL_FROM).';
const post = async (to: string, m: { subject: string; html: string; text: string; replyTo?: string; fromName?: string }) => { const f = from()!, r = await ADAPTERS[provider()].test!({ key: key() }, { name: 'Gr8r', subject: m.subject, preheader: '', html: m.html, text: m.text, from: { name: m.fromName ?? f.name, email: f.email }, replyTo: m.replyTo ?? '', audience: '' }, [to]); const id = typeof r === 'string' ? '' : r.ids[0]; if (!id) throw new HttpError(502, 'The mail service answered without a message id, so nobody can tell whether it was sent.', 'provider'); return id; };
const sha = (id: string, c: string) => createHash('sha256').update(`${id}:${c}`).digest('hex');
export const isVerified = async (id: string) => !!(await (await col('users')).findOne({ _id: id }, { projection: { verified_at: 1 } }))?.verified_at;
export async function sendCode(u: { id: string; email: string }) {
  if (!canVerify()) throw new HttpError(503, NOT_SET, 'not_configured'); const code = String(randomInt(1e5, 1e6)), text = `Enter ${code} in Gr8r Elements to confirm this address. It works for 15 minutes.\n\nIf you did not ask for it, ignore this email.`;
  try { await post(u.email, { subject: `${code} is your Gr8r Elements code`, text, html: `<p style="font:16px/1.5 Helvetica,Arial,sans-serif">${text.replace(/\n\n/g, '</p><p style="font:16px/1.5 Helvetica,Arial,sans-serif">')}</p>` }); } catch (e) { console.error('[gr8r-mail]', (e as Error).message); throw new HttpError(502, 'The code could not be sent. Try again in a minute.', 'provider'); }
  await (await col('email_codes')).updateOne({ _id: u.id }, { $set: { hash: sha(u.id, code), tries: 0, expires_at: new Date(Date.now() + 15 * 60e3) } }, { upsert: true });
}
export async function checkCode(id: string, code: string) {
  const codes = await col('email_codes'), c = await codes.findOneAndUpdate({ _id: id, expires_at: { $gt: new Date() } }, { $inc: { tries: 1 } }, { returnDocument: 'after' }); if (!c || c.tries > 6) throw new HttpError(400, 'That code is no longer valid. Ask for a new one.', 'expired'); if (c.hash !== sha(id, code)) throw new HttpError(400, 'That code is not right.', 'invalid');
  await (await col('users')).updateOne({ _id: id }, { $set: { verified_at: new Date() } }); await codes.deleteOne({ _id: id });
}
/* Tests to oneself */
export const DAILY = { free: 5, pro: 25 } as const;
export interface TestRow { id: string; address: string; subject: string; status: 'queued' | 'delivered' | 'bounced' | 'failed'; reason: string; createdAt: string }
const view = (r: Tables['email_tests']): TestRow => ({ id: r._id, address: r.address, subject: r.subject, status: r.status, reason: r.reason, createdAt: r.created_at.toISOString() }), used = async (id: string, session?: Session) => (await col('email_tests')).countDocuments({ user_id: id, status: { $ne: 'failed' }, created_at: { $gt: new Date(Date.now() - 864e5) } }, { session });
export async function testState(u: { id: string; email: string; plan: 'free' | 'pro' }) { const tests = await col('email_tests'), [n, verified, last] = await Promise.all([used(u.id), isVerified(u.id), tests.find({ user_id: u.id }).sort({ created_at: -1 }).limit(5).toArray()]); return { configured: canVerify(), why: canVerify() ? '' : NOT_SET, address: u.email, verified, max: DAILY[u.plan], left: Math.max(0, DAILY[u.plan] - n), last: last.map(view) }; }
/** One email to the person who asks, and to nobody else. The place in the daily limit is taken before anything is sent. */
export async function sendSelf(u: { id: string; email: string; plan: 'free' | 'pro' }, m: { doc: EmailDoc; subject: string; html: string; text: string; design?: string }): Promise<TestRow> {
  if (!canVerify()) throw new HttpError(503, NOT_SET, 'not_configured'); if (!(await isVerified(u.id))) throw new HttpError(403, 'Confirm your own address first.', 'verify'); const subject = `[Test] ${m.subject}`.slice(0, 300);
  const tests = await col('email_tests'), row = await tx(async (session) => { await lockUser(u.id, session); if ((await used(u.id, session)) >= DAILY[u.plan]) throw new HttpError(429, `You have used your ${DAILY[u.plan]} tests for today. The next one is free again within 24 hours.`, 'limit'); const own = m.design ? await (await col('email_designs')).countDocuments({ _id: m.design, user_id: u.id }, { session }) : 0, r: Tables['email_tests'] = { _id: newId(), user_id: u.id, design_id: own ? m.design! : null, address: u.email, subject, provider: provider(), message_id: null, status: 'queued', reason: '', created_at: new Date(), checked_at: null }; await tests.insertOne(r, { session }); return view(r); });
  try { const id = await post(u.email, { subject, html: m.html, text: m.text, replyTo: u.email, fromName: m.doc.sender.name ? `${m.doc.sender.name}, test` : undefined }); await tests.updateOne({ _id: row.id }, { $set: { message_id: id } }); return row; }
  catch (e) { const why = (e as Error).message.slice(0, 400); await tests.updateOne({ _id: row.id }, { $set: { status: 'failed', reason: why } }); throw e; }
}
/** Asks the mail service what happened, and keeps its answer. Without one the test stays queued. */
export async function testStatus(u: { id: string }, id: string): Promise<TestRow> {
  const tests = await col('email_tests'), r = await tests.findOne({ _id: id, user_id: u.id }); if (!r) throw new HttpError(404, 'That test does not exist.', 'missing'); const { message_id, provider: p } = r, out = view(r); if (r.status !== 'queued' || !message_id) return out;
  const d = await ADAPTERS[p].delivery!({ key: key() }, message_id), status = d.state === 'delivered' ? 'delivered' : d.state === 'failed' ? 'bounced' : 'queued'; await tests.updateOne({ _id: id }, { $set: { status, reason: d.note ?? '', checked_at: new Date() } }); return { ...out, status, reason: d.note ?? '' };
}
