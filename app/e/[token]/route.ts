import { appUrl, HttpError, ip, limit, route } from '@/lib/server/http';
import { col } from '@/lib/server/db';
import { htmlSample } from '@/lib/email/export';
/** Public view of a shared email. The page may load images and styles and nothing else, so nothing in it can run. */
export const GET = route(async (req, c) => {
  limit(`share:${ip(req)}`, 120, 60e3); const { token } = await c.params, d = await (await col('email_designs')).findOne({ share_token: token, deleted_at: null }); if (!d) throw new HttpError(404, 'This link is off or was never valid.', 'missing');
  return new Response((await htmlSample(d.doc, appUrl(req))).html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; img-src * data:; style-src 'unsafe-inline' *; font-src *; base-uri 'none'; form-action 'none'; sandbox allow-popups allow-popups-to-escape-sandbox", 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } });
});
