import assert from 'node:assert/strict';
import test from 'node:test';
import { unzipSync } from 'fflate';
import { file, png, setup, text } from './browser';
const x = setup();
/** How much of a canvas or picture differs between two looks at it. */
const grab = (p: any, s: string) => p.locator(s).first().evaluate((c: HTMLCanvasElement) => { const o = document.createElement('canvas'); o.width = 32; o.height = 20; const g = o.getContext('2d')!; g.drawImage(c, 0, 0, 32, 20); return [...g.getImageData(0, 0, 32, 20).data]; });
const far = (a: number[], b: number[]) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
test('gradients: collections, search, color and the old address', async () => {
  const p = await x.page(); await p.goto('/illustrations'); assert.match(p.url(), /\/gradients$/); await p.getByRole('heading', { level: 1, name: 'Animated Gradients' }).waitFor(); assert.equal(await p.locator('article[id^=gradient-]').count(), 102); assert.equal(await p.getByRole('heading', { level: 2 }).count(), 17);
  await p.getByRole('group', { name: 'Collection' }).getByRole('button', { name: 'Typeset' }).click(); await p.waitForFunction(() => document.querySelectorAll('article[id^=gradient-]').length === 6); await p.waitForURL(/set=typeset/);
  await p.getByRole('group', { name: 'Collection' }).getByRole('button', { name: 'All', exact: true }).click(); await p.getByRole('searchbox', { name: 'Search gradients' }).fill('molten gold'); await p.getByRole('status').filter({ hasText: /^1 gradient(?!s)/ }).waitFor(); await p.getByRole('button', { name: 'Clear all' }).click(); await p.getByRole('combobox', { name: 'Color' }).selectOption('Blue'); const n = await p.locator('article[id^=gradient-]').count(); assert.ok(n > 8 && n < 102); await p.context().close();
});
test('gradients: cards move, rest on request, and stay still with reduced motion', async () => {
  const p = await x.page(); await p.goto('/gradients?set=quicksilver'); const c = '#gradient-molten-gold canvas'; await p.waitForFunction((s: string) => !document.querySelector(s)!.className.includes('opacity-0'), c); const a = await grab(p, c); await p.waitForTimeout(1200); assert.ok(far(a, await grab(p, c)) > 1);
  await p.getByRole('radio', { name: 'Still' }).click(); await p.waitForFunction((s: string) => document.querySelector(s)!.className.includes('opacity-0'), c); await p.context().close();
  const r = await x.page({ reducedMotion: 'reduce' }); await r.goto('/gradients?set=quicksilver'); await r.waitForTimeout(900); assert.match((await r.locator(c).getAttribute('class'))!, /opacity-0/); await r.context().close();
});
test('gradients: colors and look change the preview, a link brings them back, arrows go on', async () => {
  const p = await x.page(); await p.goto('/gradients?open=peach-fuzz'); const d = p.getByRole('dialog', { name: 'Peach Fuzz' }); await d.getByRole('button', { name: 'Pause' }).click(); await p.waitForTimeout(500); const a = await grab(p, 'canvas[data-live]'); await d.getByRole('button', { name: 'Reverse' }).click(); await p.waitForTimeout(500); assert.ok(far(a, await grab(p, 'canvas[data-live]')) > 2);
  await d.getByRole('button', { name: 'Copy link' }).click(); const u: string = await p.evaluate(() => navigator.clipboard.readText()); assert.match(u, /look=fff8ee-/); const q = await x.page(); await q.goto(u.replace(x.base, '')); assert.equal(await q.getByLabel('Ground color').inputValue(), '#fff8ee'); await q.context().close();
  await d.getByRole('button', { name: 'Reset' }).click(); assert.equal(await d.getByLabel('Ground color').inputValue(), '#c4356b'); await d.getByRole('heading', { level: 2 }).click(); await p.keyboard.press('ArrowRight'); await p.getByRole('dialog', { name: 'Lagoon' }).waitFor(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); await p.context().close();
});
test('gradients: PNG, video, GIF and a whole collection', { timeout: 200000 }, async () => {
  const p = await x.page(); await p.goto('/gradients?open=whiteout'); const d = p.getByRole('dialog'); await d.getByRole('combobox', { name: 'Size of the file' }).selectOption('1080x1350'); assert.deepEqual(png((await file(p, () => d.getByRole('button', { name: /^PNG/ }).click())).data)!.slice(0, 2), [1080, 1350]);
  await d.getByRole('combobox', { name: 'Size of the file' }).selectOption('1200x630'); await d.getByRole('slider', { name: 'Loop' }).fill('4'); const g = await file(p, () => d.getByRole('button', { name: /^GIF/ }).click()); assert.equal(text(g.data.slice(0, 6)), 'GIF89a');
  const v = await file(p, () => d.getByRole('button', { name: /^Video/ }).click()); assert.ok(v.data.length > 20000); const m = await p.evaluate(async (b: string) => { const e = document.createElement('video'); e.muted = true; e.src = `data:video/webm;base64,${b}`; await new Promise((ok, no) => { e.onloadeddata = ok; e.onerror = () => no(new Error('film')); }); return [e.videoWidth, e.videoHeight, e.duration]; }, Buffer.from(v.data).toString('base64')); assert.deepEqual(m.slice(0, 2), [1200, 630]); assert.ok(Math.abs(m[2] - 4) < 0.1, String(m[2])); await p.context().close();
  const q = await x.page(); await q.goto('/gradients?set=isoline&motion=still'); const z = unzipSync((await file(q, () => q.getByRole('button', { name: 'Download 6 PNG from Isoline' }).click())).data); assert.equal(Object.keys(z).length, 6); assert.deepEqual(png(z['reef-map.png'])!.slice(0, 2), [2560, 1440]); await q.context().close();
});
test('gradients: the web page file plays by itself', async () => {
  const p = await x.page(); await p.goto('/gradients?open=sonar'); const d = p.getByRole('dialog'); await d.getByRole('radio', { name: 'HTML' }).click(); const f = await file(p, () => d.getByRole('button', { name: 'Web page' }).click()); await p.context().close();
  const q = await x.browser.newPage({ viewport: { width: 640, height: 400 } }), bad: string[] = []; q.on('pageerror', (e: Error) => bad.push(e.message)); await q.setContent(text(f.data)); await q.waitForTimeout(700); const a = await q.screenshot(); await q.waitForTimeout(700); assert.ok(!a.equals(await q.screenshot())); assert.deepEqual(bad, []); await q.close();
});
test('gradients: nothing went wrong in the console', () => assert.deepEqual(x.errors, []));
