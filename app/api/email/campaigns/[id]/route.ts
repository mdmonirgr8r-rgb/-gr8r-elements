import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { own } from '@/lib/server/connections';
import { nameSchema, ownDesign } from '@/lib/server/email';
import { ownCampaign, settings, view } from '@/lib/server/campaigns';
export const GET = route(async (_r, x) => { const u = await requireUser(); return json({ campaign: view(await ownCampaign(u, (await x.params).id)) }); });
/** Any edit throws away an earlier approval. */
export const PATCH = route(async (req, x) => { const u = await requireUser(), c = await ownCampaign(u, (await x.params).id); if (!['draft', 'failed'].includes(c.status)) throw new HttpError(409, 'This campaign is already on its way and cannot be changed here.', 'done'); const b = await body(req, z.object({ name: nameSchema.optional(), design: z.uuid().optional(), connection: z.uuid().optional(), settings: settings.optional() })); if (b.design) await ownDesign(u, b.design); if (b.connection) await own(u, b.connection, 'send'); const other = b.connection && b.connection !== c.connection_id; const { approval: _, ...kept } = c.settings, sent = Object.fromEntries(Object.entries(b.settings ?? {}).filter(([, v]) => v !== undefined)); if (other) for (const k of ['audience', 'audienceName', 'extra', 'fromId']) delete kept[k]; const done = await (await col('email_campaigns')).updateOne({ _id: c.id, status: { $in: ['draft', 'failed'] } }, { $set: { name: b.name ?? c.name, design_id: b.design ?? c.design_id, connection_id: b.connection ?? c.connection_id, settings: { ...kept, ...sent }, updated_at: new Date() } }); if (!done.matchedCount) throw new HttpError(409, 'This campaign is already on its way and cannot be changed here.', 'done'); return json({ campaign: view(await ownCampaign(u, c.id)) }); });
export const DELETE = route(async (_r, x) => { const u = await requireUser(), c = await ownCampaign(u, (await x.params).id); await (await col('email_campaigns')).deleteOne({ _id: c.id }); return json({ ok: true }); });
