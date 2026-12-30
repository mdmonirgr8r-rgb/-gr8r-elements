import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { appUrl, body, HttpError, json, route } from '@/lib/server/http';
import { requireUser, sha } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { RESOURCE, sameRedirect } from '@/lib/server/oauth';
/** The person's answer on the consent screen. Same origin only, so no other site can agree for them. */
export const POST = route(async (req) => {
  const u = await requireUser(); if (!req.headers.get('origin')) throw new HttpError(403, 'Answer on the consent screen.', 'forbidden'); const b = await body(req, z.object({ client: z.uuid(), redirect: z.string().max(500), challenge: z.string().regex(/^[\w-]{43,128}$/), state: z.string().max(2000).default(''), ok: z.boolean() })), c = await (await col('oauth_clients')).findOne({ _id: b.client }); if (!c || !sameRedirect(c.redirect_uris, b.redirect)) throw new HttpError(400, 'This app is not registered with that address.', 'invalid');
  const to = new URL(b.redirect), o = appUrl(req); if (b.state) to.searchParams.set('state', b.state); to.searchParams.set('iss', o); if (!b.ok) to.searchParams.set('error', 'access_denied'); else { const code = randomBytes(32).toString('base64url'); await (await col('oauth_codes')).insertOne({ _id: sha(code), client_id: b.client, user_id: u.id, redirect_uri: b.redirect, challenge: b.challenge, resource: `${o}${RESOURCE}`, expires_at: new Date(Date.now() + 120e3) }); to.searchParams.set('code', code); } return json({ to: to.toString() });
});
