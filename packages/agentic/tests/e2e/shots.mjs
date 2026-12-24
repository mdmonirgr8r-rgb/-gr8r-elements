/* Compares pictures of all states with the ones in tests/e2e/shots. --update writes them again. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import pixelmatch from 'pixelmatch';
import sharp from 'sharp';
import { BASE, chromium, pool, registry, report, still } from './kit.mjs';
const update = process.argv.includes('--update'),
  dir = 'tests/e2e/shots',
  out = 'test-results',
  browser = await chromium.launch(),
  fails = [],
  jobs = Object.keys(registry.categories).flatMap((c) =>
    [
      ['phone', 390, 'light', 'clean'],
      ['phone', 390, 'dark', 'classic'],
      ['desktop', 900, 'light', 'classic'],
      ['desktop', 900, 'dark', 'clean'],
    ].map(([d, w, t, style]) => ({ c, d, w, t, style, ids: registry.items.filter((i) => i.category === c).map((i) => i.id) })),
  );
mkdirSync(dir, { recursive: true });
mkdirSync(out, { recursive: true });
await pool(jobs, 6, async ({ c, d, w, t, style, ids }) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: 600 }, colorScheme: t, reducedMotion: 'reduce' });
  await still(ctx);
  const p = await ctx.newPage(),
    name = `${c}-${d}-${t}.webp`;
  /* All components of a category under each other in one picture. Tall ones are cut, because their head shows a change as well. */
  const take = async () => {
    const parts = [];
    for (const id of ids) {
      await p.goto(`${BASE}/preview/${id}?still=1&theme=${t}&style=${style}`);
      await p.waitForSelector('[data-ready]');
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(150);
      const h = Math.min(600, Math.ceil(await p.evaluate(() => document.querySelector('[data-ready]').getBoundingClientRect().height)));
      parts.push({ input: await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } }), h });
    }
    /* In columns, because a WebP picture has a largest height. */
    let y = 0, x = 0, high = 0;
    const layers = parts.map((q) => {
      if (y + q.h > 12000) {
        x += w;
        y = 0;
      }
      const l = { input: q.input, left: x, top: y };
      y += q.h;
      high = Math.max(high, y);
      return l;
    });
    return sharp({ create: { width: x + w, height: high, channels: 4, background: '#fff' } }).composite(layers).png().toBuffer();
  };
  const read = async (b) => {
      const { data, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    },
    save = (f, b, o) => sharp(b, o).webp({ quality: 82, effort: 4 }).toFile(f);
  if (update) {
    await save(`${dir}/${name}`, await take());
    return void (await ctx.close());
  }
  if (!existsSync(`${dir}/${name}`)) {
    await ctx.close();
    return void fails.push(`${name}: no picture to compare with, run with --update`);
  }
  const old = await read(readFileSync(`${dir}/${name}`));
  let why = '';
  /* A second look, because fonts and lines sometimes settle a moment later. */
  for (let k = 0; k < 2; k++) {
    if (k) await p.waitForTimeout(900);
    const shot = await take(),
      now = await read(shot),
      file = `${out}/${name}`;
    if (old.width !== now.width || old.height !== now.height) {
      await save(file, shot);
      why = `${old.width}x${old.height} is now ${now.width}x${now.height}`;
      continue;
    }
    const diff = Buffer.alloc(old.data.length),
      px = pixelmatch(old.data, now.data, diff, old.width, old.height, { threshold: 0.25 });
    if (px <= 900) {
      why = '';
      break;
    }
    await save(file, diff, { raw: { width: old.width, height: old.height, channels: 4 } });
    why = `${px} pixels differ, see ${file}`;
  }
  if (why) fails.push(`${name}: ${why}`);
  await ctx.close();
});
await browser.close();
report('shots', fails, jobs.length);
