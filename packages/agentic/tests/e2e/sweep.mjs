/* node tests/e2e/sweep.mjs [ids or category, or "pages" for blocks and screens] [part/parts]
   Every component in every state: no errors, nothing sticks out at 280, 390, 768 and 1280 px, no axe problem in light and dark. */
import { axe, BASE, chromium, overflow, pool, registry, report, still } from './kit.mjs';
const [part, parts] = (process.argv[3] ?? '1/1').split('/').map(Number),
  pagesOnly = process.argv[2] === 'pages',
  only = ['all', 'pages'].includes(process.argv[2]) ? undefined : process.argv[2]?.split(','),
  browser = await chromium.launch(),
  fails = [],
  jobs = (pagesOnly ? Object.keys(registry.compositions).map((id) => ({ id, category: 'pages' })) : registry.items)
    .filter((i) => !only || only.includes(i.id) || only.includes(i.category))
    .filter((_, i) => i % parts === part - 1)
    .map((i) => ({ id: i.id, cat: i.category }));
let n = 0;
const states = Object.fromEntries(registry.items.map((i) => [i.id, i.stateValues]));
const pages = await Promise.all(
  Array.from({ length: 5 }, async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await still(c);
    const p = await c.newPage();
    p.where = '';
    p.on('pageerror', (e) => fails.push(`${p.where}: ${e.message.slice(0, 200)}`));
    p.on('console', (m) => {
      if (m.type() === 'error' && !/error-boundary/.test(p.where))
        fails.push(`${p.where}: console ${m.text().slice(0, 260)}`);
    });
    return p;
  }),
);
await pool(jobs, 5, async (j, _, w) => {
  const p = pages[w],
    go = async (v, name) => {
      p.where = `${j.id} / ${name}`;
      await p.setViewportSize({ width: 390, height: 800 });
      await p.goto(`${BASE}/preview/${j.id}?still=1&theme=light&style=${name === 'Default' ? 'classic' : 'clean'}&v=${encodeURIComponent(JSON.stringify(v))}`);
      await p.waitForSelector('[data-ready]', { timeout: 15000 });
      await p.waitForTimeout(120);
      for (const width of [390, 280, 768, 1280]) {
        await p.setViewportSize({ width, height: 800 });
        await p.waitForTimeout(60);
        for (const o of await p.evaluate(overflow)) fails.push(`${p.where} at ${width}: ${o}`);
        n++;
        if (width !== 390 && width !== 1280) continue;
        if (!(await p.evaluate(() => 'axe' in window))) await p.evaluate(axe);
        for (const dark of [false, true]) {
          await p.evaluate((d) => document.documentElement.classList.toggle('dark', d), dark);
          const r = await p.evaluate(() =>
            window.axe
              .run('#preview', {
                runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
                rules: {
                  region: { enabled: false },
                  'page-has-heading-one': { enabled: false },
                  'heading-order': { enabled: false },
                },
              })
              .then((x) =>
                x.violations.map(
                  (v) =>
                    `${v.id}: ${v.nodes[0].html.slice(0, 160)} | ${(v.nodes[0].any[0]?.message ?? v.nodes[0].all[0]?.message ?? v.help).slice(0, 170)}`,
                ),
              ),
          );
          for (const v of r) fails.push(`${p.where} ${width} ${dark ? 'dark' : 'light'}: ${v}`);
          n++;
        }
        await p.evaluate(() => document.documentElement.classList.remove('dark'));
      }
    };
  await go({}, 'Default');
  for (const [name, v] of Object.entries(states[j.id] ?? {})) await go(v, name);
}).catch((e) => fails.push(String(e).slice(0, 400)));
await browser.close();
report('sweep', fails, n);
