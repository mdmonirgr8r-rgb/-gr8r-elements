import { json, route } from '@/lib/server/http';
import { col } from '@/lib/server/db';
/** How often each template was really used. Only totals leave the server. */
export const GET = route(async () => json({ used: Object.fromEntries((await (await col('email_designs')).aggregate<{ _id: string; n: number }>([{ $match: { template_id: { $gt: '' } } }, { $group: { _id: '$template_id', n: { $sum: 1 } } }]).toArray()).map((r) => [r._id, r.n])) }));
