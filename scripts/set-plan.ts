/** Local entitlement switch: npm run plan -- you@example.com pro */
import { closeDb, col } from '../lib/server/db';
const [email, plan] = process.argv.slice(2);
if (!email || !['free', 'pro'].includes(plan)) { console.error('Usage: npm run plan -- <email> <free|pro>'); process.exit(1); }
const r = await (await col('users')).updateOne({ email: email.toLowerCase() }, { $set: { plan: plan as 'free' | 'pro' } }); await closeDb();
console.log(r.matchedCount ? `${email} is now on ${plan}` : `No account for ${email}`); process.exit(r.matchedCount ? 0 : 1);
