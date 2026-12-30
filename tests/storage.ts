/** A throwaway MongoDB, the real server in the version Atlas runs, for tests about storage. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MongoClient } from 'mongodb';
import { localMongo } from '@/lib/server/local-db';
export async function mongo() {
  const dir = mkdtempSync(join(tmpdir(), 'gr8r-db-')), s = await localMongo(dir), client = await new MongoClient(s.uri).connect(), url = (name: string) => s.uri.replace('/gr8r?', `/${name}?`);
  return { url, db: (name: string) => client.db(name), stop: async () => { await client.close(); await s.stop(); rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }); } };
}
/** An object storage with the S3 protocol. It checks every signature itself, from the published rules and not from our code. */
export async function objects() {
  const { createHash, createHmac } = await import('node:crypto'), { createServer: http } = await import('node:http'), files = new Map<string, { data: Buffer; type: string }>(), KEY = 'AKTEST', SECRET = 'not-a-real-secret', state = { down: false };
  const s = http(async (q, r) => {
    const chunks: Buffer[] = []; for await (const c of q) chunks.push(c as Buffer); const body = Buffer.concat(chunks), u = new URL(q.url!, 'http://x'), end = (code: number, b: string | Buffer = '', type = 'application/xml') => { r.writeHead(code, { 'Content-Type': type }); r.end(b); }; if (state.down) return end(503, 'SlowDown');
    const m = /Credential=([^/]+)\/(\d{8})\/([^/]+)\/s3\/aws4_request, ?SignedHeaders=([^,]+), ?Signature=(\w+)/.exec(q.headers.authorization ?? ''); if (!m) { const f = files.get(u.pathname); return q.method === 'GET' && f && u.pathname.startsWith('/public') ? end(200, f.data, f.type) : end(403, 'AccessDenied'); }
    const sha = (x: Buffer | string) => createHash('sha256').update(x).digest('hex'); if (sha(body) !== q.headers['x-amz-content-sha256']) return end(400, 'XAmzContentSHA256Mismatch');
    const canon = `${q.method}\n${u.pathname}\n\n${m[4].split(';').map((h) => `${h}:${q.headers[h]}\n`).join('')}\n${m[4]}\n${sha(body)}`, text = `AWS4-HMAC-SHA256\n${q.headers['x-amz-date']}\n${m[2]}/${m[3]}/s3/aws4_request\n${sha(canon)}`; let k: Buffer = createHmac('sha256', `AWS4${SECRET}`).update(m[2]).digest(); for (const x of [m[3], 's3', 'aws4_request']) k = createHmac('sha256', k).update(x).digest(); if (m[1] !== KEY || createHmac('sha256', k).update(text).digest('hex') !== m[5]) return end(403, 'SignatureDoesNotMatch');
    if (q.method === 'PUT') { files.set(u.pathname, { data: body, type: q.headers['content-type'] ?? '' }); return end(200); } if (q.method === 'DELETE') { files.delete(u.pathname); return end(204); } const f = files.get(u.pathname); return f ? end(200, f.data, f.type) : end(404, 'NoSuchKey');
  }); await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${(s.address() as { port: number }).port}`;
  return { at, files, state, env: { S3_ENDPOINT: at, S3_BUCKET: 'mail', S3_REGION: 'eu-central-1', S3_ACCESS_KEY_ID: KEY, S3_SECRET_ACCESS_KEY: SECRET } as Record<string, string>, stop: () => new Promise<void>((ok) => { s.closeAllConnections(); s.close(() => ok()); }) };
}
