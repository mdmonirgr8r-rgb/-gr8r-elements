import { z } from 'zod';
import { body, ip, json, limit, route } from '@/lib/server/http';
import { col, newId } from '@/lib/server/db';
import { SERVICES } from '@/lib/content/services';
export const POST = route(async (req) => {
  limit(`inq:${ip(req)}`, 5, 3600e3);
  const b = await body(req, z.object({ name: z.string().trim().min(1, 'Enter your name').max(80), email: z.string().trim().pipe(z.email('Enter a valid email address')), service: z.enum(SERVICES.map((s) => s.id) as [string, ...string[]]), budget: z.string().max(40), message: z.string().trim().min(20, 'Tell us a little more, at least 20 characters').max(4000) }));
  const id = newId(); await (await col('inquiries')).insertOne({ _id: id, name: b.name, email: b.email, service: b.service, budget: b.budget, message: b.message, created_at: new Date() });
  return json({ id }, { status: 201 });
});
