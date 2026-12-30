import { createHash, randomBytes } from 'node:crypto';
import { join } from 'node:path';
import type { ClientSession, Collection, Db, Document, MongoClient } from 'mongodb';
import { HttpError } from './http';
import { INDEXES, type Name, type Tables } from './tables';
export type { Name, Tables } from './tables';
export type Session = ClientSession;
/**
 * Where accounts and their work are kept: MongoDB, on Atlas when the site is hosted. 'missing' is a hosted server without MONGODB_URI. Its own disk is private to one
 * instance and is thrown away with it, so nothing is written there: a refused save can be repeated, a save that disappears later cannot.
 */
export const storageMode = (): 'mongodb' | 'local' | 'missing' => (process.env.MONGODB_URI ? 'mongodb' : process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY ? 'missing' : 'local');
export const NO_STORAGE = 'This server has no database, so nothing can be saved in an account here. The site owner has to set MONGODB_URI. Work you do now stays in this browser.';
/** Text ids that sort by the time they were made, also within one millisecond (UUID version 7). Something that must not be guessed gets a random id instead. */
let last = 0, n = 0;
export function newId() { const now = Date.now(); if (now > last) { last = now; n = 0; } else if (++n > 0xfff) { last++; n = 0; } const t = last.toString(16).padStart(12, '0'), r = randomBytes(8); r[0] = (r[0] & 0x3f) | 0x80; const h = r.toString('hex'); return `${t.slice(0, 8)}-${t.slice(8)}-7${n.toString(16).padStart(3, '0')}-${h.slice(0, 4)}-${h.slice(4)}`; }
/** The way JSON would store it: no `undefined`, no dates, no classes. */
export const plain = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
export const isId = (v: unknown): v is string => typeof v === 'string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v);
export const taken = (e: unknown) => (e as { code?: number })?.code === 11000;

interface Conn { client: MongoClient; db: Db }
async function connect(): Promise<Conn> {
  if (storageMode() === 'missing') throw new HttpError(503, NO_STORAGE, 'storage');
  const { MongoClient: Client } = await import('mongodb'), uri = process.env.MONGODB_URI || (await (await import('./local-db')).localMongo(process.env.GR8R_DATA ?? join(process.cwd(), '.data'))).uri;
  const client = new Client(uri, { appName: 'gr8r-elements', maxPoolSize: process.env.VERCEL ? 5 : 20, maxIdleTimeMS: 30e3, serverSelectionTimeoutMS: 10e3, retryWrites: true, writeConcern: { w: 'majority' } });
  try { await client.connect(); const db = client.db(); if (db.databaseName === 'test') throw new Error('MONGODB_URI names no database. Add one before the question mark, such as mongodb+srv://…mongodb.net/gr8r?…'); await prepare(db); return { client, db }; } catch (e) { await client.close().catch(() => { /* it never opened */ }); throw e; }
}
/** Production and preview must never share a database. The first deployment writes its kind into it, and the other kind is refused. */
const stage = () => (process.env.VERCEL_ENV === 'production' ? 'production' : process.env.VERCEL_ENV === 'preview' ? 'preview' : process.env.GR8R_STAGE || '');
/** Names the shape of the data. It changes with every index, and each new one is built once. */
export const SHAPE = createHash('sha256').update(JSON.stringify(INDEXES)).digest('hex').slice(0, 12);
async function prepare(db: Db) {
  const meta = db.collection<Tables['meta']>('meta'), now = stage();
  if (now) { await meta.updateOne({ _id: 'environment' }, { $setOnInsert: { value: now } }, { upsert: true }).catch((e) => { if (!taken(e)) throw e; }); const was = (await meta.findOne({ _id: 'environment' }))!.value; if (was !== now) throw new HttpError(503, `This database belongs to the ${was} site. Give the ${now} site its own MONGODB_URI.`, 'storage'); }
  if ((await meta.findOne({ _id: 'shape' }))?.value === SHAPE) return;
  /* Both commands do nothing when their work is already done, so servers that start together do not disturb each other. */
  await Promise.all(Object.entries(INDEXES).map(async ([name, l]) => { await db.createCollection(name).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; }); if (l.length) await db.collection(name).createIndexes(l); }));
  await meta.updateOne({ _id: 'shape' }, { $set: { value: SHAPE } }, { upsert: true });
}
const g = globalThis as unknown as { __gr8rDb?: Promise<Conn> };
const open = () => (g.__gr8rDb ??= connect().catch((e) => { g.__gr8rDb = undefined; throw e; }));
export const closeDb = async () => { const c = await g.__gr8rDb; g.__gr8rDb = undefined; await c?.client.close(); };
/**
 * One collection. Two rules for every filter: a value from outside is checked to be text first, and a value that can be null or undefined never goes in,
 * because MongoDB answers `{ field: null }` with every row that has no such field.
 */
export const col = async <N extends Name>(name: N): Promise<Collection<Tables[N]>> => (await open()).db.collection<Tables[N]>(name);
/** The same rows without their types, for work that is equal in several collections. */
export const rows = async (name: Name) => (await open()).db.collection<{ _id: string } & Document>(name);
/** Several writes that count as one. If any of them fails, none of them happened. The function can run again when two people write the same row, so it only talks to the database, and always with the session. */
export const tx = async <T,>(fn: (s: Session) => Promise<T>): Promise<T> => { const { client } = await open(); return client.withSession((s) => s.withTransaction(() => fn(s))) as Promise<T>; };
/** Lets one request of a person wait for the other, so a limit cannot be passed by asking twice at once. */
export const lockUser = async (id: string, session: Session) => { await (await col('users')).updateOne({ _id: id }, { $inc: { lock: 1 } }, { session }); };
export const ping = async () => { await (await open()).db.command({ ping: 1 }); };
