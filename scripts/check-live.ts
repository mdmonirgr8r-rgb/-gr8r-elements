/**
 * Opens a deployed site the way a visitor does and says what works. Run: npx tsx scripts/check-live.ts https://… [folder for screenshots]
 * A new account that saves and is deleted again, every style, motion on hover, focus and tap, sound on a press, search, copy, download, tablet and phone, every sound file, console errors and missing files.
 * The host may challenge a machine that asks for too much too fast. Those answers are counted apart. The check then waits as told, starts that part again, and never tries to get round it.
 */
import { randomBytes } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { GLYPHS, STYLES, STYLE_INFO, validateSvg } from '../packages/core/src/index';
import { playwright } from '../tests/e2e/helpers';
const base = process.argv[2]?.replace(/\/$/, ''), shots = process.argv[3]; if (!base) { console.error('Give the address of the site.'); process.exit(1); }
let errors: string[] = [], missing: string[] = [], failed: string[] = [], passed = 0, challenged = 0; const rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
let lines: [string, boolean, string][] = []; const ok = (name: string, yes: unknown, more = '') => { lines.push([name, !!yes, more]); };
/** One part of the check. If the host challenged this machine meanwhile, the part says nothing about the site: it waits and starts again. */
const part = async (run: () => Promise<void>) => {
  for (let round = 1; ; round++) {
    const was = challenged, e = errors.length, m = missing.length; lines = []; let broke: unknown; try { await run(); } catch (x) { broke = x; }
    if (challenged > was && round < 5) { errors = errors.slice(0, e); missing = missing.slice(0, m); console.log(`     the host challenged ${challenged - was} requests of this machine, waiting ${round * 2} minutes`); for (const c of browser.contexts()) await c.close(); await rest(round * 120_000); continue; }
    if (broke) lines.push([`stopped: ${String((broke as Error).message).split('\n')[0]}`, false, '']); for (const [name, yes, more] of lines) { if (yes) passed++; else failed.push(name); console.log(`${yes ? 'ok  ' : 'FAIL'} ${name}${more ? ` (${more})` : ''}`); } await rest(gap); return;
  }
};
const gap = /localhost|127\.0\.0\.1/.test(base) ? 0 : 20_000;
const browser = await playwright().chromium.launch();
const open = async (o: object = {}) => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...o }); c.setDefaultTimeout(30_000);
  await c.addInitScript('globalThis.__name = (f) => f; window.__plays = 0; { const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__plays++; return s.apply(this, a); }; }');
  const p = await c.newPage(); p.on('pageerror', (e: Error) => errors.push(`${p.url()} ${e.message}`)); p.on('console', (m: any) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`${p.url()} ${m.text()}`); }); p.on('response', (r: any) => { if (r.headers()['x-vercel-mitigated']) challenged++; else if (r.status() >= 400) missing.push(`${r.status()} ${r.url().replace(base, '')}`); }); return p;
};
const go = async (p: any, path: string) => { const r = await p.goto(base + path, { waitUntil: 'load', timeout: 60_000 }); return r.status() as number; };
const drawn = (p: any) => p.waitForFunction(() => { const l = [...document.querySelectorAll('[role=listitem]')]; return l.length > 0 && l.every((e) => e.querySelector('svg[id^="g-"]')); }, null, { timeout: 45_000 });
const whole = new Set<string>(), rests = (p: any) => p.waitForFunction(() => !document.querySelector('[role=listitem] svg style'));
const box = (p: any) => p.getByLabel('Search icons by name, shape or meaning'), find = async (p: any, words: string, id: string) => { await box(p).fill(words); await p.locator(`[data-icon="${id}"]`).waitFor(); await drawn(p); };
await part(async () => {
  const p = await open(), password = randomBytes(18).toString('base64url'), email = `check-${randomBytes(6).toString('hex')}@example.com`, saved = (path: string) => p.waitForResponse((r: any) => r.url().endsWith(path) && r.ok()); let made = false;
  try {
    await go(p, '/signin'); /* The button answers once the page has started. */ for (let i = 0; i < 10 && !(await p.locator('#a-name').count()); i++) { await p.getByRole('button', { name: 'Create an account' }).click(); await p.waitForTimeout(500); } await p.locator('#a-name').fill('Live Check'); await p.locator('#a-email').fill(email); await p.locator('#a-pass').fill(password); await Promise.all([saved('/api/auth/register'), p.locator('form button.btn-dark').first().click()]); made = true; await p.waitForURL(`${base}/`); ok('sign up on the page', true); await rest(gap / 4);
    await go(p, '/icons?q=folder'); await p.locator('[data-icon=folder]').click(); const d = p.getByRole('complementary', { name: 'Icon details' }); await Promise.all([saved('/api/favorites'), d.getByRole('button', { name: 'Save Folder', exact: true }).click()]); await d.getByRole('button', { name: 'Add to collection' }).click(); await p.locator('#new-col').fill('Launch'); await Promise.all([saved('/api/collections'), p.keyboard.press('Enter')]); await rest(gap / 4);
    await go(p, '/saved'); await p.getByText('Folder', { exact: true }).first().waitFor(); if (shots) await p.screenshot({ path: `${shots}/account.png` }); await go(p, '/collections'); await p.getByText('Launch').first().waitFor(); ok('a saved icon and a collection are there after loading the page again', true);
  } finally { if (made) { let gone = false; for (let i = 0; i < 4 && !gone; i++) { if (i) await rest(gap * 3); gone = await p.evaluate(async (w: string) => (await fetch('/api/auth/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: w }) })).ok, password).catch(() => false); } ok('the account is deleted again', gone); if (!gone) console.log(`     ${email} is still there, delete it by hand`); } await p.context().close(); }
});
await part(async () => {
  const p = await open(), t = Date.now(); ok('icon page answers', (await go(p, '/icons')) === 200); await drawn(p); console.log(`     icons on screen after ${((Date.now() - t) / 1000).toFixed(1)} s`);
  const said = await p.locator('p[role=status]').innerText(); ok('count of icons', said.startsWith(GLYPHS.length.toLocaleString('en')), said.split(',').slice(0, 2).join(','));
  if (shots) await p.screenshot({ path: `${shots}/desktop.png` });
  // One base drawing, one symbol in an object and one status, in all styles, from the page itself.
  for (const [words, id] of [['bell', 'bell'], ['calendar heart', 'calendar-heart'], ['folder lock', 'folder-lock']] as const) {
    if (!GLYPHS.some((g) => g.id === id)) continue; await find(p, words, id); await p.locator(`[data-icon="${id}"]`).click(); const d = p.getByRole('complementary', { name: 'Icon details' }), seen = new Set<string>(); let still = 0, wrong = 0, slow = 0;
    for (const s of STYLES) {
      const cell = p.locator('[role=listitem]', { has: p.locator(`[data-icon="${id}"]`) }), art = () => cell.locator('svg[id^="g-"]').first().evaluate((e: Element) => e.outerHTML), radio = d.getByRole('radio', { name: STYLE_INFO[s].name, exact: true });
      // A style that is already on changes nothing. Any other has to bring a new picture before it is judged.
      const on = await radio.isChecked(), was = await art(), t0 = Date.now(); await radio.click(); await rests(p); if (!on) while ((await art()) === was && Date.now() - t0 < 5000) await p.waitForTimeout(40); await drawn(p); const a = await art(); seen.add(a); slow = Math.max(slow, Date.now() - t0); if (validateSvg(a.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).length) wrong++;
      await p.mouse.move(5, 5); await cell.locator('[data-icon]').hover(); try { await p.waitForFunction(() => !!document.querySelector('[role=listitem] svg style'), null, { timeout: 2500 }); } catch { still++; } await rests(p); if ((await art()) !== a) wrong++;
    }
    ok(`${id}: 13 different styles`, seen.size === 13, `${seen.size}, slowest change ${slow} ms`); ok(`${id}: moves on hover in every style and ends on the still picture`, !still && !wrong, still || wrong ? `still ${still}, wrong ${wrong}` : '');
  }
  await p.locator('[data-icon][tabindex="0"]').focus(); await rests(p); await p.keyboard.press('ArrowRight'); try { await p.waitForFunction(() => !!document.querySelector('[role=listitem] svg style'), null, { timeout: 2500 }); ok('moves on keyboard focus', true); } catch { ok('moves on keyboard focus', false); }
  const d = p.getByRole('complementary', { name: 'Icon details' }); await find(p, 'folder', 'folder'); await p.locator('[data-icon=folder]').click(); await d.getByRole('button', { name: 'Copy', exact: true }).click(); await p.waitForFunction(() => navigator.clipboard.readText().then((x) => x.startsWith('<svg'))); ok('copy gives a valid SVG', !validateSvg(await p.evaluate(() => navigator.clipboard.readText())).length);
  for (const [name, head] of [['SVG', '<svg'], ['PNG', '\x89PNG'], ['WEBP', 'RIFF']] as const) { const b = d.getByRole('button', { name, exact: true }); if (!(await b.count())) { console.log(`     no ${name} button`); continue; } const [f] = await Promise.all([p.waitForEvent('download'), b.first().click()]); ok(`download ${name}`, readFileSync(await f.path()).toString('latin1').startsWith(head), f.suggestedFilename()); }
  await box(p).fill('calender'); await p.locator('[data-icon=calendar]').waitFor(); ok('search forgives a typo', true); await box(p).fill('zzzzqqqq'); await p.getByText('Nothing matches').waitFor(); ok('search says when nothing matches', true); await p.context().close();
});
await part(async () => {
  const p = await open(), got: string[] = []; p.on('response', (r: any) => { const m = /sounds\/hover\/([\w-]+)\.\w+/.exec(r.url()); if (m) got.push(`${m[1]} ${r.status()}`); }); await go(p, '/icons?q=lock%20check'); await drawn(p); await p.locator('[data-icon=lock-check]').hover(); await p.waitForTimeout(500); ok('silent until a press', !got.length && (await p.evaluate(() => (window as any).__plays)) === 0);
  await p.locator('[data-icon=lock-check]').click(); await p.waitForFunction(() => (window as any).__plays >= 2); ok('a press plays the object and then its status', got.length === 2 && got.every((x) => /20[06]$/.test(x)), got.join(', '));
  await p.getByRole('button', { name: /^Sound settings/ }).click(); await p.getByRole('switch', { name: 'Sound', exact: true }).click(); await p.keyboard.press('Escape'); await go(p, '/icons?q=bell'); await drawn(p); await p.locator('[data-icon=bell]').click(); await p.waitForTimeout(600); ok('sound off is remembered', (await p.evaluate(() => (window as any).__plays)) === 0); await p.context().close();
});
for (const [name, o] of [['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]] as const) await part(async () => {
  const p = await open(o); await go(p, '/icons'); await drawn(p); ok(`${name}: nothing runs off the side`, await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); if (shots) await p.screenshot({ path: `${shots}/${name}.png` });
  await box(p).fill('bell'); await p.locator('[data-icon=bell]').waitFor(); await drawn(p); await p.locator('[data-icon=bell]').tap(); await p.waitForFunction(() => (window as any).__plays >= 1); ok(`${name}: a tap plays motion and sound`, await p.evaluate(() => document.getAnimations().some((a) => (a.effect as KeyframeEffect).target?.closest('svg')))); await p.waitForTimeout(1200); if (shots) await p.screenshot({ path: `${shots}/${name}-open.png` }); await p.context().close();
});
await part(async () => {
  const p = await open({ reducedMotion: 'reduce' }); await go(p, '/icons?q=bell'); await drawn(p); await p.locator('[data-icon=bell]').hover(); await p.waitForTimeout(200); ok('reduced motion is respected', !(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && (a.effect as KeyframeEffect).getKeyframes().some((k) => k.transform && k.transform !== 'none')).length))); await p.context().close();
  const q = await open(); for (const path of ['/', '/icons', '/components', '/avatars', '/gradients', '/motion', '/developer', '/services']) { const s = await go(q, path); await q.waitForTimeout(400); ok(`page ${path}`, s === 200, `${s}`); await rest(gap / 10); } await q.context().close();
});
await browser.close();
await part(async () => { const files = readdirSync('public/sounds/hover').filter((f) => /\.(mp3|ogg)$/.test(f)).filter((f) => !whole.has(f)), bad: string[] = []; for (let i = 0; i < files.length && !bad.length; i += 6) { const was = challenged; await Promise.all(files.slice(i, i + 6).map(async (f) => { const r = await fetch(`${base}/sounds/hover/${f}`), n = (await r.arrayBuffer()).byteLength; if (r.headers.has('x-vercel-mitigated')) { challenged++; return; } if (r.status !== 200 || n !== readFileSync(`public/sounds/hover/${f}`).length) bad.push(`${f} ${r.status} ${n}`); else whole.add(f); })); if (challenged > was) return; await rest(gap / 20); } ok(`all ${whole.size} sound files are served whole`, !bad.length, bad.slice(0, 5).join(', ')); });
await part(async () => { ok('no console errors', !errors.length, [...new Set(errors)].slice(0, 6).join(' | ')); ok('no missing files', !missing.length, [...new Set(missing)].slice(0, 8).join(' | ')); });
console.log(`\n${passed} passed, ${failed.length} failed${failed.length ? `: ${failed.join('; ')}` : ''}`); process.exit(failed.length ? 1 : 0);
