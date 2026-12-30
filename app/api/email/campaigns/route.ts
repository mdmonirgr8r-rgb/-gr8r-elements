import { z } from 'zod';
import { body, json, route } from '@/lib/server/http';
import { needPro, requireUser } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
import { nameSchema, ownDesign } from '@/lib/server/email';
import { campaigns, ownCampaign, view } from '@/lib/server/campaigns';
import { EMAIL_LIMITS } from '@/lib/plans';
export const GET = route(async () => { const u = await requireUser(); return json({ campaigns: (await campaigns({ user_id: u.id }, 200)).map(view) }); });
export const POST = route(async (req) => { const u = await requireUser(); if (!EMAIL_LIMITS[u.plan].campaigns) throw needPro('Campaigns'); const b = await body(req, z.object({ name: nameSchema, design: z.uuid().optional() })), d = b.design ? await ownDesign(u, b.design) : null, s = d?.doc.sender, id = newId(), now = new Date(); await (await col('email_campaigns')).insertOne({ _id: id, user_id: u.id, design_id: d?.id ?? null, connection_id: null, name: b.name, status: 'draft', settings: d ? { subject: d.doc.subject, preheader: d.doc.preheader, fromName: s!.name, fromEmail: s!.email, replyTo: s!.replyTo } : {}, doc: null, remote_id: null, message: '', stats: null, approved_at: null, created_at: now, updated_at: now }); return json({ campaign: view(await ownCampaign(u, id)) }, { status: 201 }); });
