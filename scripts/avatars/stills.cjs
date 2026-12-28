/* node scripts/avatars/stills.cjs: a small picture of every avatar, for lists and while the drawing loads. */
const { chromium } = require('playwright'), { writeFileSync, mkdirSync } = require('fs'), { execFileSync } = require('child_process'), path = require('path');
(async () => {
  const root = path.join(__dirname, '../..'), out = path.join(root, 'public/avatars/still'), all = JSON.parse(execFileSync('npx', ['tsx', path.join(__dirname, 'list.ts')], { cwd: root, maxBuffer: 1e9 }).toString()); mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage(); await p.goto("about:blank");
  for (const [id, svg] of all) { const u = await p.evaluate(async (s) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(i, 0, 0, 320, 320); return c.toDataURL('image/webp', 0.86); }, svg); writeFileSync(path.join(out, `${id}.webp`), Buffer.from(u.split(',')[1], 'base64')); }
  console.log(all.length, 'pictures'); await b.close();
})();
