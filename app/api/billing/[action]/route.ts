import { createHmac, timingSafeEqual } from 'node:crypto';
import { appUrl, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
type C = { params: Promise<{ action: string }> };
const env = (k: string) => process.env[k];
async function stripe<T>(path: string, form: Record<string, string>): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${env('STRIPE_SECRET_KEY')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });
  const d = await r.json(); if (!r.ok) { console.error('[stripe]', d.error?.message); throw new HttpError(502, 'Stripe could not process that. You were not charged.', 'billing'); } return d;
}
const ready = () => { if (!env('STRIPE_SECRET_KEY') || !env('STRIPE_PRICE_ID') || !env('STRIPE_WEBHOOK_SECRET')) throw new HttpError(503, 'Payments are not connected on this deployment yet. No charge was made.', 'billing_off'); };
export const POST = route<C>(async (req, { params }) => {
  const { action } = await params;
  if (action === 'webhook') return webhook(req);
  const origin = req.headers.get('origin'); if (origin && new URL(origin).host !== (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))) throw new HttpError(403, 'Cross-origin request refused.');
  const u = await requireUser(); ready(); const url = appUrl(req);
  if (action === 'checkout') {
    if (u.plan === 'pro' && !u.testing) throw new HttpError(409, 'You already have Pro.', 'already');
    const s = await stripe<{ url: string }>('checkout/sessions', { mode: 'subscription', 'line_items[0][price]': env('STRIPE_PRICE_ID')!, 'line_items[0][quantity]': '1', client_reference_id: u.id, ...(u.stripe_customer ? { customer: u.stripe_customer } : { customer_email: u.email }), success_url: `${url}/account?upgraded=1`, cancel_url: `${url}/pro` });
    return json({ url: s.url });
  }
  if (action === 'portal') { if (!u.stripe_customer) throw new HttpError(409, 'There is no subscription to manage.', 'none'); return json({ url: (await stripe<{ url: string }>('billing_portal/sessions', { customer: u.stripe_customer, return_url: `${url}/account` })).url }); }
  throw new HttpError(404, 'Not found.');
}, { crossOrigin: true });
/** Plans change only here, from events carrying a valid Stripe signature. */
async function webhook(req: Request) {
  const secret = env('STRIPE_WEBHOOK_SECRET'); if (!secret) throw new HttpError(503, 'Webhook secret is not set.', 'billing_off');
  const raw = await req.text(), sig = (req.headers.get('stripe-signature') ?? '').split(',').map((x) => x.split('=')), t = sig.find(([k]) => k === 't')?.[1];
  const want = createHmac('sha256', secret).update(`${t}.${raw}`).digest();
  const ok = t && Math.abs(Date.now() / 1000 - +t) < 300 && sig.some(([k, v]) => { if (k !== 'v1' || !v) return false; const b = Buffer.from(v, 'hex'); return b.length === want.length && timingSafeEqual(b, want); });
  if (!ok) throw new HttpError(400, 'Invalid signature.', 'signature');
  const ev = JSON.parse(raw), o = ev.data.object;
  const users = await col('users'), seen = await col('stripe_events'), text = (v: unknown): v is string => typeof v === 'string' && !!v; if (!text(ev.id)) throw new HttpError(400, 'An event needs an id.', 'invalid'); if (await seen.findOne({ _id: ev.id })) return json({ received: true });
  if (ev.type === 'checkout.session.completed' && text(o.client_reference_id) && o.payment_status !== 'unpaid') await users.updateOne({ _id: o.client_reference_id }, { $set: { plan: 'pro', stripe_customer: text(o.customer) ? o.customer : null } });
  /* Without the check an event with no customer would match everybody who never paid. */
  if ((ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') && text(o.customer)) {
    const live = ev.type.endsWith('updated') && ['active', 'trialing', 'past_due'].includes(o.status), end = o.current_period_end ?? o.items?.data?.[0]?.current_period_end;
    await users.updateMany({ stripe_customer: o.customer }, { $set: { plan: live ? 'pro' : 'free', plan_until: end ? new Date(end * 1000) : null } });
  }
  // Recorded last, so a failed update is retried by Stripe.
  await seen.updateOne({ _id: ev.id }, { $setOnInsert: { created_at: new Date() } }, { upsert: true });
  return json({ received: true });
}
