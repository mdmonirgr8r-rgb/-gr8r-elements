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
      ['phone', 390],
      ['tablet', 768],
      ['desktop', 1280],
    ].flatMap(([d, w]) => ['light', 'dark'].map((t) => ({ c, d, w, t }))),
  );
mkdirSync(dir, { recursive: true });
mkdirSync(out, { recursive: true });
await pool(jobs, 6, async ({ c, d, w, t }) => {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 900 },
    colorScheme: t,
    reducedMotion: 'reduce',
  });
  await still(ctx);
  const p = await ctx.newPage(),
    name = `${c}-${d}-${t}.webp`;
  await p.goto(`${BASE}/preview/all/${c}`);
  await p.evaluate(
    ([t]) => {
      document.documentElement.classList.add('still');
      document.documentElement.classList.toggle('dark', t === 'dark');
    },
    [t],
  );
  const k = registry.items.filter((i) => i.category === c).length;
  await p.waitForFunction((k) => document.querySelectorAll('section[data-ready]').length >= k, k);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  const read = async (b) => {
      const { data, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    },
    save = (f, b, o) => sharp(b, o).webp({ lossless: true, effort: 4 }).toFile(f);
  if (update) {
    await save(`${dir}/${name}`, await p.screenshot({ fullPage: true }));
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
    const shot = await p.screenshot({ fullPage: true }),
      now = await read(shot),
      file = `${out}/${name}`;
    if (old.width !== now.width || old.height !== now.height) {
      await save(file, shot);
      why = `${old.width}x${old.height} is now ${now.width}x${now.height}`;
      continue;
    }
    const diff = Buffer.alloc(old.data.length),
      px = pixelmatch(old.data, now.data, diff, old.width, old.height, { threshold: 0.15 });
    if (px <= 200) {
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
