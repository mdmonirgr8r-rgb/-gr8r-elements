import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { MongoClient } from 'mongodb';
/** The version that Atlas runs. */
export const MONGO = '8.0.40';
const free = (want = 0) => new Promise<number>((ok, no) => { const s = createServer(); s.once('error', no); s.listen(want, '127.0.0.1', () => { const p = (s.address() as { port: number }).port; s.close(() => ok(p)); }); });
const answers = async (uri: string) => { const c = new MongoClient(uri, { serverSelectionTimeoutMS: 1500 }); try { await c.connect(); return (await c.db('admin').command({ hello: 1 })).isWritablePrimary === true; } catch { return false; } finally { await c.close(); } };
/**
 * A real MongoDB on this computer, for development and tests. It is downloaded once, keeps its files in `dir` and stops with the process that started it.
 * It runs as a replica set of one, because only a replica set has transactions. A second process that uses the same folder shares the server.
 */
export async function localMongo(dir: string): Promise<{ uri: string; stop: () => Promise<void> }> {
  const files = join(dir, 'mongo'), note = join(dir, 'mongo.port'), at = (p: number) => `mongodb://127.0.0.1:${p}/gr8r?directConnection=true`; mkdirSync(files, { recursive: true });
  const old = existsSync(note) ? +readFileSync(note, 'utf8') : 0; if (old && (await answers(at(old)))) return { uri: at(old), stop: async () => { /* somebody else started it */ } };
  const { MongoMemoryServer } = await import('mongodb-memory-server-core').catch(() => { throw new Error('No MONGODB_URI is set and the local database is not installed. Run npm install, or set MONGODB_URI.'); });
  const port = await free(old).catch(() => free()), s = await MongoMemoryServer.create({ binary: { version: MONGO }, instance: { port, ip: '127.0.0.1', dbPath: files, replSet: 'rs0', storageEngine: 'wiredTiger' } }), c = new MongoClient(at(port)), members = [{ _id: 0, host: `127.0.0.1:${port}` }];
  try {
    await c.connect(); const admin = c.db('admin');
    await admin.command({ replSetInitiate: { _id: 'rs0', members } }).catch(async (e) => { if (e.codeName !== 'AlreadyInitialized') throw e; if (old !== port) { const { config } = await admin.command({ replSetGetConfig: 1 }); await admin.command({ replSetReconfig: { ...config, version: config.version + 1, members }, force: true }); } });
    for (let i = 0; !(await admin.command({ hello: 1 })).isWritablePrimary; i++) { if (i > 300) throw new Error('The local database did not start.'); await new Promise((r) => setTimeout(r, 100)); }
  } catch (e) { await s.stop({ doCleanup: false }); throw e; } finally { await c.close(); }
  writeFileSync(note, String(port)); return { uri: at(port), stop: async () => { await s.stop({ doCleanup: false }); } };
}
