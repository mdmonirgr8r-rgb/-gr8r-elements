import { createHash, timingSafeEqual } from 'node:crypto';
import { ip, json, limit, route } from '@/lib/server/http';
import { sha } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { issue } from '@/lib/server/oauth';
const cors = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', Pragma: 'no-cache' }, no = (error: string, error_description: string) => json({ error, error_description }, { status: 400, headers: cors });
/** Codes and refresh tokens work once. Both are deleted by the same command that reads them. */
export const POST = route(async (req) => {
  limit(`oauth-token:${ip(req)}`, 120, 60e3); const f = new URLSearchParams(await req.text()), g = f.get('grant_type'), client = f.get('client_id') ?? '';
  if (g === 'authorization_code') { const c = await (await col('oauth_codes')).findOneAndDelete({ _id: sha(f.get('code') ?? '') }); if (!c || +c.expires_at < Date.now() || c.client_id !== client || c.redirect_uri !== f.get('redirect_uri')) return no('invalid_grant', 'The code is not valid.'); const a = Buffer.from(createHash('sha256').update(f.get('code_verifier') ?? '').digest('base64url')), b = Buffer.from(c.challenge); if (a.length !== b.length || !timingSafeEqual(a, b)) return no('invalid_grant', 'The verifier does not match.'); const r = f.get('resource'); if (r && r !== c.resource) return no('invalid_target', 'The code was made for another resource.'); return json(await issue(client, c.user_id, c.resource), { headers: cors }); }
  if (g === 'refresh_token') { const t = await (await col('oauth_tokens')).findOneAndDelete({ _id: sha(f.get('refresh_token') ?? ''), kind: 'refresh', client_id: client, expires_at: { $gt: new Date() } }); if (!t) return no('invalid_grant', 'The refresh token is not valid.'); return json(await issue(client, t.user_id, t.resource), { headers: cors }); }
  return no('unsupported_grant_type', 'Use authorization_code or refresh_token.');
}, { crossOrigin: true });
export const OPTIONS = () => new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type,authorization' } });
