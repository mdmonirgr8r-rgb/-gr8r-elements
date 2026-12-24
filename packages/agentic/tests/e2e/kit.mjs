import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = createRequire('/opt/node22/lib/node_modules/')('playwright');
}
export const { chromium, devices } = pw,
  BASE = process.env.BASE_URL ?? 'http://localhost:3000',
  registry = JSON.parse(readFileSync('generated/registry.json', 'utf8')),
  axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
/* Same clock in every test, so that times and pictures do not change. */
export const still = async (ctx) => {
  await ctx.addInitScript(() => {
    const t = Date.UTC(2026, 2, 12, 9, 31),
      D = Date;
    class F extends D {
      constructor(...a) {
        super(...(a.length ? a : [t]));
      }
      static now() {
        return t;
      }
    }
    window.Date = F;
  });
};
export async function pool(list, n, fn) {
  const q = [...list.entries()];
  await Promise.all(
    Array.from({ length: n }, async (_, w) => {
      for (let x; (x = q.shift());) await fn(x[1], x[0], w);
    }),
  );
}
export function report(name, fails, count) {
  const u = [...new Set(fails)];
  if (u.length) {
    console.log(u.slice(0, 60).join('\n'));
    console.log(`${name}: ${u.length} problems in ${count} checks`);
    process.exitCode = 1;
  } else console.log(`${name}: ${count} checks passed`);
}
/** Everything that sticks out of the page or is cut without a way to scroll or a title. */
export const overflow = () => {
  const w = document.documentElement.clientWidth,
    bad = [];
  if (document.documentElement.scrollWidth > w + 1)
    for (const e of document.querySelectorAll('#preview *, main *')) {
      const r = e.getBoundingClientRect();
      if (
        r.width &&
        r.right > w + 1 &&
        !e.closest('svg') &&
        !(
          e.parentElement &&
          e.parentElement.closest('.overflow-auto,.overflow-x-auto,.overflow-y-auto,.overflow-hidden,.sr-only')
        )
      ) {
        bad.push(
          `${e.tagName.toLowerCase()} "${(e.textContent ?? '').slice(0, 40)}" ends at ${Math.round(r.right)} of ${w}`,
        );
        break;
      }
    }
  for (const e of document.querySelectorAll('#preview *, main *')) {
    const s = getComputedStyle(e);
    if (
      s.overflowX !== 'hidden' ||
      s.textOverflow === 'ellipsis' ||
      s.webkitLineClamp !== 'none' ||
      e.closest('svg,.sr-only,[role=progressbar],[aria-hidden=true],[inert],[data-canvas]') ||
      e.scrollWidth <= e.clientWidth + 2 ||
      !e.clientWidth
    )
      continue;
    const w2 = e.getBoundingClientRect();
    const t = [...e.querySelectorAll('*')].find((x) => {
      const r = x.getBoundingClientRect();
      return (
        r.width &&
        x.children.length === 0 &&
        r.right > w2.right + 2 &&
        !x.closest(
          '.overflow-auto,.overflow-x-auto,.overflow-y-auto,.truncate,.sr-only,[aria-hidden=true],[inert],[data-canvas]',
        )
      );
    });
    if (t) bad.push(`"${(t.textContent ?? '').slice(0, 40)}" is cut inside ${e.tagName.toLowerCase()}`);
  }
  return bad;
};
