import { z } from 'zod';
import { appUrl, body, HttpError, limit, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col } from '@/lib/server/db';
import { docSchema } from '@/lib/server/email';
import { conn as toConn, own } from '@/lib/server/connections';
import { run, type AiEvent } from '@/lib/server/ai/agent';
import { sniff } from '@/lib/email/image-size';
export const maxDuration = 300;
const input = z.object({ doc: docSchema, prompt: z.string().trim().min(1, 'Write what you want').max(8000), connection: z.uuid(), model: z.string().min(1, 'Choose a model').max(200), history: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(8000) })).max(20).default([]), sel: z.array(z.string().max(40)).max(100).default([]), images: z.array(z.string().max(4_500_000)).max(3).default([]), brand: z.boolean().default(true) });
/** Streams what the model does, one JSON object per line, and ends with the finished document. Nothing is saved here: the person decides whether to apply it. */
export const POST = route(async (req) => {
  const u = await requireUser(); limit(`ai:${u.id}`, 60, 600e3); const b = await body(req, input), conn = await own(u, b.connection, 'ai');
  const images = b.images.map((s) => { const buf = Buffer.from(s, 'base64'), i = sniff(new Uint8Array(buf)); if (!i) throw new HttpError(415, 'Attach PNG, JPG, GIF or WebP images.', 'invalid'); return { mime: i.mime, data: s }; });
  const brand = b.brand ? (await (await col('email_brands')).findOne({ user_id: u.id, active: true }))?.data ?? null : null, mcp = (await (await col('connections')).find({ user_id: u.id, kind: 'mcp', status: { $ne: 'new' } }).sort({ created_at: 1 }).limit(8).toArray()).map(toConn); await (await col('ai_approvals')).deleteMany({ user_id: u.id, created_at: { $lt: new Date(Date.now() - 3600e3) } });
  const enc = new TextEncoder(), stop = new AbortController(); req.signal.addEventListener('abort', () => stop.abort());
  const stream = new ReadableStream({ async start(ctl) { const emit = (e: AiEvent | { type: 'ping' }) => { try { ctl.enqueue(enc.encode(JSON.stringify(e) + '\n')); } catch { stop.abort(); } }, beat = setInterval(() => emit({ type: 'ping' }), 15e3);
    try { await run({ userId: u.id, pro: u.plan === 'pro', conn, model: b.model, doc: b.doc, prompt: b.prompt, history: b.history, sel: b.sel, images, brand, mcp, origin: appUrl(req), signal: stop.signal, emit }); } catch (e) { if (!stop.signal.aborted) { if (!(e instanceof HttpError)) console.error('[gr8r-ai]', e); emit({ type: 'error', message: e instanceof HttpError ? e.message : 'Something failed on our side. Your email is unchanged.', code: e instanceof HttpError ? e.code : 'internal' }); } } finally { clearInterval(beat); try { ctl.close(); } catch { /* the browser left */ } } }, cancel() { stop.abort(); } });
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } });
});
