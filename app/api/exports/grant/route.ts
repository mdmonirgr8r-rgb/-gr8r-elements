import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { currentUser, limits } from '@/lib/server/auth';
/** Batch exports are assembled in the browser. The server decides whether the size is allowed. */
export const POST = route(async (req) => { const b = await body(req, z.object({ count: z.number().int().min(1).max(5000) })), max = limits(await currentUser()).batch; if (b.count > max) throw new HttpError(402, `Free exports stop at ${max} icons per file. You selected ${b.count}.`, 'upgrade'); return json({ ok: true }); });
