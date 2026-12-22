import { CATEGORIES } from '@gr8rstudio/core';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { join } from 'node:path';
import { unzipSync } from 'fflate';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { GLYPHS } from '@gr8rstudio/core';
import { client, newUser, root, serve, stripeEvent } from './helpers';
let s: Awaited<ReturnType<typeof serve>>, key = ''; before(async () => { s = await serve(); }); after(() => s?.stop());
const folder = { kind: 'icon', id: 'folder' };
test('accounts: register, duplicate, wrong password, sign out, password change', async () => {
  const { c, email, r } = await newUser(s.base); assert.equal(r.status, 201); assert.ok(!r.text.includes('pass')); assert.equal(r.data.user.plan, 'free'); assert.match(r.headers.get('set-cookie')!, /HttpOnly/i);
  assert.equal((await client(s.base)('auth/register', 'POST', { email, password: 'correct horse', name: 'x' })).status, 409); assert.equal((await client(s.base)('auth/login', 'POST', { email, password: 'nope' })).status, 401); assert.equal((await client(s.base)('auth/register', 'POST', { email: 'bad', password: 'x', name: '' })).status, 400);
  assert.equal((await c('auth/password', 'POST', { current: 'wrong', password: 'new password' })).status, 403); assert.equal((await c('auth/password', 'POST', { current: 'correct horse', password: 'new password' })).status, 200);
  await c('auth/logout', 'POST'); assert.equal((await c('auth/me')).data.user, null); assert.equal((await c('auth/login', 'POST', { email, password: 'new password' })).status, 200); assert.equal((await c('auth/delete', 'POST', { password: 'new password' })).status, 200); assert.equal((await c('auth/login', 'POST', { email, password: 'new password' })).status, 401);
});
test('writes: refused across origins and without a session', async () => { const { c } = await newUser(s.base); assert.equal((await c('favorites', 'POST', { add: [folder] }, { Origin: 'https://evil.example' })).status, 403); assert.equal((await client(s.base)('favorites', 'POST', { add: [folder] })).status, 401); assert.equal((await c('favorites', 'POST', { add: [{ kind: 'icon', id: 'does-not-exist' }] })).status, 400); });
test('collections: create, fill, rename, limit, ownership', async () => {
  const { c } = await newUser(s.base), other = await newUser(s.base), made = await c('collections', 'POST', { name: 'First', items: [folder] }); assert.equal(made.status, 201, made.text);
  const id = made.data.collection?.id ?? made.data.id; assert.equal((await c(`collections/${id}`, 'PATCH', { name: 'Renamed' })).status, 200);
  const st = (await c('state')).data; assert.equal(st.collections[0].name, 'Renamed'); assert.deepEqual(st.collections[0].items, [folder]);
  assert.ok([403, 404].includes((await other.c(`collections/${id}`, 'PATCH', { name: 'Stolen' })).status)); assert.ok([403, 404].includes((await other.c(`collections/${id}`, 'DELETE')).status));
  await c('collections', 'POST', { name: '2' }); await c('collections', 'POST', { name: '3' }); assert.equal((await c('collections', 'POST', { name: '4' })).status, 402); assert.equal((await c(`collections/${id}`, 'DELETE')).status, 200); assert.equal((await c('state')).data.collections.length, 2);
});
test('plans: free limits hold on the server, checkout is honest when billing is off', async () => { const { c } = await newUser(s.base); assert.equal((await c('exports/grant', 'POST', { count: 25 })).status, 200); assert.equal((await c('exports/grant', 'POST', { count: 26 })).status, 402); assert.equal((await c('exports/library')).status, 402); assert.equal((await c('keys', 'POST', { name: 'x' })).status, 402); const r = await c('billing/checkout', 'POST'); assert.equal(r.status, 503); assert.match(r.data.error, /No charge was made/); });
test('billing webhook: only a valid, fresh signature upgrades; cancel downgrades', async () => {
  const { c, id } = await newUser(s.base), o = { client_reference_id: id, customer: `cus_${id}`, payment_status: 'paid' }, plan = async () => (await c('auth/me')).data.user.plan;
  assert.equal((await stripeEvent(s.base, 'checkout.session.completed', o, { secret: 'wrong' })).status, 400); assert.equal((await stripeEvent(s.base, 'checkout.session.completed', o, { age: 900 })).status, 400); assert.equal(await plan(), 'free');
  assert.equal((await stripeEvent(s.base, 'checkout.session.completed', o)).status, 200); assert.equal(await plan(), 'pro');
  const z = await fetch(`${s.base}/api/exports/library?style=fill`, { headers: { Cookie: '' } }); assert.equal(z.status, 401);
  await stripeEvent(s.base, 'customer.subscription.deleted', { customer: o.customer, status: 'canceled', current_period_end: 1 }); assert.equal(await plan(), 'free');
});
test('pro: full archive, keys, share links, REST API', async () => {
  const { c, id } = await newUser(s.base); await stripeEvent(s.base, 'checkout.session.completed', { client_reference_id: id, customer: `cus_${id}`, payment_status: 'paid' });
  const { email } = (await c('auth/me')).data.user, login = await fetch(`${s.base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'correct horse' }) }), zip = await fetch(`${s.base}/api/exports/library?style=glass`, { headers: { Cookie: login.headers.get('set-cookie')!.split(';')[0] } }), files = unzipSync(new Uint8Array(await zip.arrayBuffer())); assert.equal(Object.keys(files).length, GLYPHS.length); assert.match(new TextDecoder().decode(Object.values(files)[0]), /^<svg/);
  const k = await c('keys', 'POST', { name: 'ci' }); key = k.data.key; assert.match(key, /^lum_/); assert.ok(!(await c('keys')).text.includes(key));
  const col = (await c('collections', 'POST', { name: 'Shared <b>', items: [folder] })).data, cid = col.collection?.id ?? col.id, sh = await c(`collections/${cid}`, 'PATCH', { share: true }); assert.equal(sh.status, 200, sh.text); const token = (await c('state')).data.collections[0].shareToken; const page = await fetch(`${s.base}/share/${token}`); assert.equal(page.status, 200); assert.ok((await page.text()).includes('Shared &lt;b&gt;')); await c(`collections/${cid}`, 'PATCH', { share: false }); assert.equal((await fetch(`${s.base}/share/${token}`)).status, 404);
  const api = (p: string, h: Record<string, string> = { Authorization: `Bearer ${key}` }) => fetch(`${s.base}/api/v1/icons${p}`, { headers: h }); assert.equal((await api('', {})).status, 401); assert.equal((await api('/nope-nope')).status, 404); assert.equal((await api('?limit=banana')).status, 400);
  const all = await (await api('?limit=2000')).json(); assert.equal(all.total, GLYPHS.length); assert.equal(all.icons.length, 2000); const svg = await api('/folder?style=glass&format=svg&size=48'); assert.match(svg.headers.get('content-type')!, /svg/); assert.match(await svg.text(), /width="48"/);
  assert.ok((await (await api('?query=calender&limit=5')).json()).icons[0].id.includes('calendar'));
});
const check = async (mcp: Client) => {
  const { tools } = await mcp.listTools(); assert.equal(tools.length, 12); for (const t of tools) assert.ok(t.description && t.inputSchema, t.name);
  const call = async (name: string, args: object = {}) => { const r = await mcp.callTool({ name, arguments: args as Record<string, unknown> }) as { isError?: boolean; content: { text: string }[] }; assert.ok(!r.isError, `${name}: ${r.content[0]?.text}`); return r.content[0].text; };
  assert.match(await call('search_icons', { query: 'folder', limit: 3 }), /"folder"/); for (const n of ['get_icon', 'get_icon_svg', 'get_icon_metadata', 'get_icon_styles', 'get_icon_variants', 'get_icon_animation', 'get_icon_sound_metadata', 'get_react_component']) assert.ok((await call(n, { id: 'bell' })).length > 40, n);
  assert.match(await call('export_icon', { id: 'bell', format: 'vue' }), /<template>/); assert.ok(JSON.parse(await call('export_collection', { ids: ['bell', 'folder'] }))); assert.equal(JSON.parse(await call('list_categories')).length, CATEGORIES.length);
  const miss = await mcp.callTool({ name: 'get_icon', arguments: { id: 'no-such-icon' } }) as { isError?: boolean }; assert.equal(miss.isError, true); const bad = await mcp.callTool({ name: 'export_icon', arguments: { id: 'bell', format: 'exe' } }).catch(() => ({ isError: true })) as { isError?: boolean }; assert.equal(bad.isError, true); await mcp.close();
};
test('MCP over HTTP: handshake, twelve tools, errors, auth', async () => { assert.equal((await fetch(`${s.base}/api/mcp`, { method: 'POST', body: '{}' })).status, 401); const mcp = new Client({ name: 'test', version: '1' }); await mcp.connect(new StreamableHTTPClientTransport(new URL(`${s.base}/api/mcp`), { requestInit: { headers: { Authorization: `Bearer ${key}` } } })); await check(mcp); });
test('MCP over stdio: the built server answers from the live API', async () => { const mcp = new Client({ name: 'test', version: '1' }); await mcp.connect(new StdioClientTransport({ command: process.execPath, args: [join(root, 'packages/mcp-server/dist/stdio.js')], env: { GR8R_API_URL: s.base, GR8R_API_KEY: key }, stderr: 'ignore' })); try { await check(mcp); } finally { await mcp.close(); } });
test('rankings and inquiries use stored data only', async () => { const c = client(s.base); assert.equal((await c('rank')).data.downloaded.length, 0); await c('events', 'POST', { type: 'download', items: [folder], format: 'svg' }); assert.deepEqual((await c('rank')).data.downloaded, [{ id: 'folder', n: 1 }]); assert.equal((await c('inquiries', 'POST', { name: 'A', email: 'a@example.com', service: 'nope', budget: '', message: 'x' })).status, 400); });
test('rate limit: the 121st API call in a minute is refused', async () => { let last: Response | null = null; for (let i = 0; i < 130; i++) { last = await fetch(`${s.base}/api/v1/icons?limit=1`, { headers: { Authorization: `Bearer ${key}` } }); if (last.status === 429) break; } assert.equal(last!.status, 429); assert.ok(last!.headers.get('retry-after')); });
