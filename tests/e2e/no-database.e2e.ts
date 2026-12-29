import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './browser';
import { client } from './helpers';
/** A hosted server without a database, the way the first preview runs: the library works, saving is refused, and a visitor sees no failed request. */
const x = setup(async () => ({ VERCEL: '1', VERCEL_ENV: 'preview' }));
test('without a database: browsing, copying and the front page make no failed request', async () => {
  const p = await x.page(), bad: string[] = []; p.on('response', (r: any) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  for (const u of ['/', '/icons?q=folder', '/avatars', '/gradients', '/motion', '/components']) { await p.goto(u); await p.waitForTimeout(300); }
  await p.goto('/icons?q=folder'); await p.locator('[data-icon=folder]').click(); const d = p.getByRole('complementary', { name: 'Icon details' }); await d.getByRole('button', { name: 'Copy', exact: true }).click(); await p.waitForFunction(() => navigator.clipboard.readText().then((t) => t.startsWith('<svg'))); await Promise.all([p.waitForEvent('download'), d.getByRole('button', { name: 'SVG', exact: true }).click()]); await p.waitForTimeout(400);
  assert.deepEqual(bad, []); await p.context().close();
});
test('without a database: nothing pretends to be saved', async () => {
  const c = client(x.base), e = await c('events', 'POST', { type: 'copy', items: [{ kind: 'icon', id: 'folder' }] }); assert.equal(e.data.stored, false); assert.deepEqual((await c('rank')).data.downloaded, []);
  const r = await c('auth/register', 'POST', { email: 'x@example.com', password: 'correct horse', name: 'X' }); assert.equal(r.status, 503); assert.equal(r.data.code, 'storage');
});
test('no console errors', () => assert.deepEqual(x.errors, []));
