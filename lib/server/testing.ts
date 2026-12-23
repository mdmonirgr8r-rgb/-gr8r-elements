import { timingSafeEqual, createHash } from 'node:crypto';
/**
 * Pro for testing. The owner and a demo account can use every paid feature while the product is built.
 * It works on a developer's computer and on a private staging site that says so with GR8R_STAGE=staging.
 * It is off on every production deployment, and wherever live payments are connected. Stripe stays the only source of a real plan.
 */
export function testStage(): 'local' | 'staging' | null {
  const e = process.env; if (e.VERCEL_ENV === 'production' || /^(sk|rk)_live_/.test(e.STRIPE_SECRET_KEY ?? '')) return null;
  if (e.NODE_ENV !== 'production') return 'local'; return e.GR8R_STAGE === 'staging' ? 'staging' : null;
}
const mail = (v?: string) => (v ?? '').trim().toLowerCase();
/** The optional demo account. Its first password comes from the environment and is never in the code. A short one is ignored. */
export function demoAccount() { const email = mail(process.env.DEMO_PRO_EMAIL), password = process.env.DEMO_PRO_PASSWORD ?? ''; return testStage() && email && password.length >= 16 ? { email, password } : null; }
export const isDemoPassword = (p: string) => { const d = demoAccount(), h = (s: string) => createHash('sha256').update(s).digest(); return !!d && timingSafeEqual(h(p), h(d.password)); };
/** `granted` is a row in test_access, which only a local server writes. */
export const hasTestPro = (u: { email: string; granted?: boolean }) => !!testStage() && (!!u.granted || u.email === mail(process.env.OWNER_EMAIL) || u.email === demoAccount()?.email);
