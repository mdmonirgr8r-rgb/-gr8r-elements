import type { SendId } from '@/lib/email/connect';
import { secretOf, type Conn } from './connections';
import { models, type AiProvider } from './ai/providers';
import { discover } from './mcp-client';
import { ADAPTERS, type Creds } from './send';
export const credsOf = (c: Conn): Creds => ({ key: secretOf(c).key ?? '', region: c.config.region as string, domain: c.config.domain as string });
/** One real, harmless request. For MCP servers it also refreshes the list of tools. */
export async function check(c: Conn, origin: string): Promise<string> {
  if (c.kind === 'send') return ADAPTERS[c.provider as SendId].check(credsOf(c));
  if (c.kind === 'mcp') { const r = await discover(c, origin); c.config = { ...c.config, server: r.server, tools: r.tools }; return `${r.tools.length} ${r.tools.length === 1 ? 'tool' : 'tools'} found`; }
  try { const l = await models({ provider: c.provider as AiProvider, key: secretOf(c).key ?? '', baseUrl: c.config.baseUrl as string }); return `${l.length} models available`; } catch (e) { if (c.provider === 'compatible' && c.config.model && !/refused/.test((e as Error).message)) return 'The endpoint does not list its models, so the model name you entered is used.'; throw e; }
}
