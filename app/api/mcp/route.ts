import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createServer } from '@/packages/mcp-server/src/tools';
import { keyUser } from '@/lib/server/auth';
import { json, limit, route } from '@/lib/server/http';
import { GLYPHS } from '@gr8rstudio/core';
/** Stateless Streamable HTTP endpoint. Each request is authenticated and answered from the library. */
export const POST = route(async (req) => {
  const u = await keyUser(req); limit(`mcp:${u.id}`, 120, 60e3);
  const server = createServer({ list: async () => GLYPHS }), transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}, { crossOrigin: true });
const no = () => json({ jsonrpc: '2.0', error: { code: -32000, message: 'This server is stateless. Use POST.' }, id: null }, { status: 405, headers: { Allow: 'POST' } });
export const GET = no; export const DELETE = no;
