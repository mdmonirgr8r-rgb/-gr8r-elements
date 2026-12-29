/** node scripts/gradients/posters.cjs: draws the still pictures of all gradients with the code that also runs in the library. */
const { chromium } = require('playwright'), { buildSync } = require('esbuild'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), dir = path.join(root, 'public/gradients');
(async () => {
  const js = buildSync({ stdin: { contents: `import { GRADIENTS } from './lib/gradients/data'; import { Painter } from './lib/gradients/draw'; const p = new Painter(); window.ids = GRADIENTS.map((g) => g.id); window.shot = (i) => { const g = GRADIENTS[i]; p.draw(g.set, { ...g.look, grain: g.look.grain * 0.5 }, 640, 400, 0.1); return p.canvas.toDataURL('image/webp', 0.82).split(',')[1]; };`, resolveDir: root, loader: 'ts' }, bundle: true, write: false }).outputFiles[0].text;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.goto('about:blank'); await p.addScriptTag({ content: js }); fs.mkdirSync(dir, { recursive: true });
  const ids = await p.evaluate(() => window.ids); let n = 0; for (let i = 0; i < ids.length; i++) { const d = Buffer.from(await p.evaluate((k) => window.shot(k), i), 'base64'); fs.writeFileSync(path.join(dir, `${ids[i]}.webp`), d); n += d.length; }
  await b.close(); console.log(`${ids.length} pictures, ${Math.round(n / 1024)} KB`);
})();
