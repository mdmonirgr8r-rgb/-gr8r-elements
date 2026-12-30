import { HttpError, route } from '@/lib/server/http';
import { col, isId } from '@/lib/server/db';
import { getFile } from '@/lib/server/files';
export const GET = route(async (_r, c) => { const { id } = await c.params, gone = () => new HttpError(404, 'No such image.', 'missing'); if (!isId(id)) throw gone(); const a = await (await col('email_assets')).findOne({ _id: id }), data = a && (await getFile({ ...a, bytes: a.bytes && a.bytes.value() })); if (!a || !data) throw gone(); return new Response(data as BodyInit, { headers: { 'Content-Type': a.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Access-Control-Allow-Origin': '*' } }); });
