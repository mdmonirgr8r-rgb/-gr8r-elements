import { col, isId, type Tables } from './db';
import { HttpError } from './http';
import { open, scrub, seal } from './secrets';
import { log } from './email';
import type { AiProvider } from './ai/providers';
export interface Conn { id: string; user_id: string; kind: 'ai' | 'send' | 'mcp'; provider: string; name: string; config: Record<string, unknown>; secret: string | null; status: string; message: string; checked_at: string | null }
export const conn = (r: Tables['connections']): Conn => ({ id: r._id, user_id: r.user_id, kind: r.kind, provider: r.provider, name: r.name, config: JSON.parse(r.config), secret: r.secret, status: r.status, message: r.message, checked_at: r.checked_at?.toISOString() ?? null });
/** What the browser may see. The sealed secret never leaves this file. */
export const view = (c: Conn) => ({ id: c.id, kind: c.kind, provider: c.provider, name: c.name, config: c.config, status: c.status, message: c.message, checkedAt: c.checked_at, hasSecret: !!c.secret });
export async function own(u: { id: string }, id: string, kind?: Conn['kind']): Promise<Conn> { const c = isId(id) && (await (await col('connections')).findOne({ _id: id, user_id: u.id })); if (!c || (kind && c.kind !== kind)) throw new HttpError(404, 'That connection does not exist.', 'missing'); return conn(c); }
export const secretOf = <T = Record<string, string>>(c: Conn): T => open<T>(c.secret, c.user_id);
const set = async (c: Conn, v: Partial<Tables['connections']>) => { await (await col('connections')).updateOne({ _id: c.id }, { $set: v }); };
export const setSecret = (c: Conn, s: object) => { c.secret = seal(s, c.user_id); return set(c, { secret: c.secret }); };
export const setConfig = (c: Conn, config: Record<string, unknown>) => { c.config = config; return set(c, { config: JSON.stringify(config) }); };
/** What an AI provider needs to be called. */
export const aiCreds = (c: Conn) => ({ provider: c.provider as AiProvider, key: secretOf(c).key ?? '', baseUrl: c.config.baseUrl as string | undefined, freeOnly: c.config.freeOnly as boolean | undefined });
/** Runs something against a connection, records how it went, and keeps keys out of every message. */
export async function using<T>(c: Conn, action: string, f: () => Promise<T>): Promise<T> {
  try { const r = await f(); await Promise.all([log(c.user_id, c.id, action, true), set(c, { status: 'ok', message: '', checked_at: new Date() })]); return r; }
  catch (e) { const s = (() => { try { return secretOf(c); } catch { return {}; } })(), raw = e instanceof HttpError ? e.message : (e as Error)?.name === 'TimeoutError' ? `${c.name} did not answer in time.` : (e as Error)?.message || 'The request failed.', m = scrub(raw, { ...s, ...(s as { headers?: object }).headers }); const passing = e instanceof HttpError && ['provider_limit', 'paid_model', 'provider_model', 'refused', 'length', 'invalid'].includes(e.code); await Promise.all([log(c.user_id, c.id, action, false, m), !passing && set(c, { status: 'error', message: m, checked_at: new Date() })]); throw e instanceof HttpError ? new HttpError(e.status, m, e.code) : new HttpError(502, m, 'provider'); }
}
