import { route } from '@/lib/server/http';
import { sha } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
export const POST = route(async (req) => { const f = new URLSearchParams(await req.text()); await (await col('oauth_tokens')).deleteOne({ _id: sha(f.get('token') ?? '') }); return new Response(null, { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } }); }, { crossOrigin: true });
