import type { Binary, IndexDescription } from 'mongodb';
import type { Brand } from '@/lib/email/brand';
import type { EmailDoc, Section } from '@/lib/email/schema';
import type { Plan } from '../plans';
/**
 * Everything the database holds, one MongoDB collection for each entry. `_id` is a text id, or the hash of a secret.
 * Free JSON from outside (`presets.data`, `connections.config`) is kept as text, because its keys may be names that MongoDB reads as commands, such as "$ref".
 */
type Own = { _id: string; user_id: string; created_at: Date };
export interface Tables {
  meta: { _id: string; value: string };
  /** `lock` is only counted up, so that two requests of one person cannot both pass a limit. */
  users: { _id: string; email: string; name: string; pass: string; plan: Plan; stripe_customer: string | null; plan_until: Date | null; temp_pass: boolean; test_access: boolean; verified_at: Date | null; created_at: Date; lock: number };
  sessions: { _id: string; user_id: string; expires_at: Date };
  favorites: Own & { kind: string; item_id: string };
  collections: Own & { name: string; folder: string; share_token: string | null; items: { kind: string; id: string }[]; updated_at: Date };
  events: { _id: string; user_id: string | null; type: 'view' | 'copy' | 'download'; kind: string; item_id: string; format: string; created_at: Date };
  presets: Own & { name: string; data: string };
  api_keys: Own & { name: string; prefix: string; hash: string; last_used_at: Date | null };
  inquiries: { _id: string; name: string; email: string; service: string; budget: string; message: string; created_at: Date };
  stripe_events: { _id: string; created_at: Date };
  /** `refs` lists every id that the document mentions, so "where is this image used" is one lookup. */
  email_designs: Own & { name: string; kind: 'design' | 'template'; collection: string; template_id: string | null; share_token: string | null; doc: EmailDoc; refs: string[]; rev: number; updated_at: Date; deleted_at: Date | null };
  email_versions: { _id: string; design_id: string; label: string; doc: EmailDoc; created_at: Date };
  email_blocks: Own & { name: string; data: Section[]; rev: number; updated_at: Date };
  email_brands: Own & { name: string; data: Brand; active: boolean; updated_at: Date };
  email_assets: Own & { name: string; mime: string; w: number; h: number; size: number; bytes: Binary | null; store: 'db' | 's3' | 'blob'; key: string | null; url: string | null; folder: string; alt: string; collection: string };
  email_collections: Own & { name: string; brand_id: string | null; updated_at: Date };
  email_comments: Own & { design_id: string; author: string; node: string; body: string; done: boolean };
  email_chats: Own & { design_id: string; role: 'user' | 'assistant'; content: string; meta: { notes?: string[]; model?: string } };
  /** `_id` is the id of the person, in this one and the next. */
  email_library: { _id: string; data: Record<string, unknown>; updated_at: Date };
  email_codes: { _id: string; hash: string; tries: number; expires_at: Date };
  email_tests: Own & { design_id: string | null; address: string; subject: string; provider: 'resend' | 'brevo'; message_id: string | null; status: 'queued' | 'delivered' | 'bounced' | 'failed'; reason: string; checked_at: Date | null };
  email_campaigns: Own & { design_id: string | null; connection_id: string | null; name: string; status: 'draft' | 'sending' | 'scheduled' | 'sent' | 'failed'; settings: Record<string, string> & { approval?: { hash: string; content: string; exp: number } }; doc: EmailDoc | null; remote_id: string | null; message: string; stats: Record<string, number> | null; approved_at: Date | null; updated_at: Date };
  /** AI providers, sending platforms and MCP servers. `secret` is sealed with AES-256-GCM and never leaves the server. */
  connections: Own & { kind: 'ai' | 'send' | 'mcp'; provider: string; name: string; config: string; secret: string | null; status: 'new' | 'ok' | 'error'; message: string; checked_at: Date | null };
  connection_log: Own & { connection_id: string | null; action: string; ok: boolean; message: string };
  ai_approvals: Own & { tool: string; ok: boolean | null };
  oauth_clients: { _id: string; name: string; redirect_uris: string[]; created_at: Date };
  oauth_codes: { _id: string; client_id: string; user_id: string; redirect_uri: string; challenge: string; resource: string; expires_at: Date };
  oauth_tokens: { _id: string; kind: 'access' | 'refresh'; client_id: string; user_id: string; resource: string; expires_at: Date; created_at: Date };
}
export type Name = keyof Tables;
const on = (key: Record<string, 1 | -1>, o: Partial<IndexDescription> = {}): IndexDescription => ({ key, ...o }), once = (f: string) => on({ [f]: 1 }, { unique: true, partialFilterExpression: { [f]: { $type: 'string' } } }), ends = on({ expires_at: 1 }, { expireAfterSeconds: 0 });
/** Every list is read in the order of an index, because the smallest Atlas plan sorts only 32 MB in memory. Rows with `expires_at` are deleted by the database itself. */
export const INDEXES: Record<Name, IndexDescription[]> = {
  meta: [], users: [on({ email: 1 }, { unique: true }), once('stripe_customer')], sessions: [on({ user_id: 1 }), ends],
  favorites: [on({ user_id: 1, kind: 1, item_id: 1 }, { unique: true }), on({ user_id: 1, created_at: -1, _id: -1 })], collections: [on({ user_id: 1, created_at: 1 }), once('share_token')],
  events: [on({ kind: 1, type: 1, created_at: 1 }), on({ user_id: 1, type: 1, created_at: -1 })], presets: [on({ user_id: 1, created_at: 1 })], api_keys: [on({ hash: 1 }, { unique: true }), on({ user_id: 1, created_at: -1 })], inquiries: [on({ created_at: -1 })], stripe_events: [],
  email_designs: [on({ user_id: 1, deleted_at: 1, updated_at: -1 }), on({ user_id: 1, refs: 1 }), on({ user_id: 1, 'doc.sections.link.id': 1 }), on({ template_id: 1 }), once('share_token')], email_versions: [on({ design_id: 1, created_at: -1, _id: -1 })],
  email_blocks: [on({ user_id: 1, created_at: -1 })], email_brands: [on({ user_id: 1, active: -1, updated_at: -1 })], email_assets: [on({ user_id: 1, created_at: -1, _id: -1 })], email_collections: [on({ user_id: 1, name: 1 }, { unique: true })],
  email_comments: [on({ design_id: 1, created_at: 1, _id: 1 }), on({ user_id: 1 })], email_chats: [on({ design_id: 1, created_at: -1, _id: -1 }), on({ user_id: 1 })], email_library: [], email_codes: [ends], email_tests: [on({ user_id: 1, created_at: -1 }), on({ design_id: 1 })],
  email_campaigns: [on({ user_id: 1, updated_at: -1 }), on({ design_id: 1 }), on({ connection_id: 1 })], connections: [on({ user_id: 1, kind: 1, created_at: 1 })], connection_log: [on({ user_id: 1, created_at: -1, _id: -1 }), on({ connection_id: 1 })], ai_approvals: [on({ user_id: 1, created_at: 1 })],
  oauth_clients: [], oauth_codes: [on({ user_id: 1 }), ends], oauth_tokens: [on({ user_id: 1, client_id: 1 }), ends],
};
