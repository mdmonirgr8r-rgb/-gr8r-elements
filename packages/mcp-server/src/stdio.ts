#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { Glyph } from '@gr8rstudio/core';
import { createServer } from './tools';
const base = (process.env.GR8R_API_URL ?? 'http://localhost:3000').replace(/\/$/, ''), key = process.env.GR8R_API_KEY;
if (!key) { console.error('GR8R_API_KEY is missing. Create a key under Account, then set it in your MCP client config.'); process.exit(1); }
let cache: { at: number; list: Glyph[] } | null = null;
const source = { async list() {
  if (cache && Date.now() - cache.at < 300_000) return cache.list;
  const r = await fetch(`${base}/api/v1/icons?limit=2000&fields=all`, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`Gr8r Elements API ${r.status}: ${((await r.json().catch(() => ({}))) as { error?: string }).error ?? r.statusText}`);
  cache = { at: Date.now(), list: ((await r.json()) as { icons: Glyph[] }).icons }; return cache.list;
} };
await source.list().catch((e) => { console.error(e.message); process.exit(1); });
await createServer(source).connect(new StdioServerTransport());
console.error(`Gr8r Elements MCP ready, ${cache!.list.length} icons from ${base}`);
