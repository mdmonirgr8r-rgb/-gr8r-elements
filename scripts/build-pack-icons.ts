/** Builds the studio icon pack: a WEBP still of every model for the site, and one HTML file that holds the whole pack. Run after changing lib/three/pack-*. Names after the command redraw only those stills, "page" writes only the HTML file. */
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PACK, PACK_GROUPS } from '../lib/content/pack-icons';
const { chromium } = createRequire(import.meta.url)('playwright'), read = (f: string) => readFileSync(f, 'utf8'), only = process.argv.slice(2), files = ['a', 'b', 'c', 'd', 'e'];
const bundle = async (contents: string, more = {}) => (await build({ stdin: { contents, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', ...more })).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), queue = only[0] === 'page' ? [] : PACK.filter((p) => !only.length || only.includes(p.key)); let size = 0;
if (queue.length) {
  const js = await bundle(`import { openStudio, build, drop } from './lib/three/pack-core.js'; import { MODELS } from './lib/three/pack-icons.js'; const s = openStudio(document.createElement('canvas')); window.shot = (k) => { const c = document.createElement('canvas'), g = build(MODELS[k], k); c.width = c.height = 512; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; s.show(g); x.drawImage(s.picture(1024), 0, 0, 512, 512); drop(g); return c.toDataURL('image/webp', .9); };`);
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => {
    const p = await b.newPage(); p.on('pageerror', (e: Error) => { throw e; }); await p.setContent('<body></body>'); await p.addScriptTag({ content: js });
    for (let q = queue.shift(); q; q = queue.shift()) { const f = Buffer.from((await p.evaluate((k: string) => (window as never as { shot(k: string): string }).shot(k), q.key)).split(',')[1], 'base64'); size += f.length; writeFileSync(`public/3d/${q.id}.webp`, f); }
  })); console.log(`Stills written to public/3d, ${Math.round(size / 1024)} KB`);
}
if (!only.length || only[0] === 'page') {
  // The file carries only the parts of Three.js that it uses. The code of the models stays readable.
  const core = read('lib/three/pack-core.js'), used = [...new Set([...core.matchAll(/\bT\.([A-Z]\w+)/g)].map((m) => m[1]))].sort(), extra = [...core.matchAll(/^import \{ ([\w, ]+) \} from '(three\/examples\/[^']+)';$/gm)];
  const lib = (await bundle(`export { ${used.join(', ')} } from 'three';${extra.map(([, n, f]) => `export { ${n} } from '${f}';`).join('')}`, { minify: true, globalName: 'THREE', legalComments: 'none' })).replace(/<\/script/g, '<\\/script');
  const plain = (s: string) => s.replace(/^import \* as T from 'three';$/m, `const T = window.THREE, { ${extra.map((m) => m[1]).join(', ')} } = T;`).replace(/^import .*;\n/gm, '').replace(/^export \{[^}]*\};$/m, '').replace(/^export (const|function)/gm, '$1');
  const page = await b.newPage(); await page.setContent('<body></body>');
  const list = []; for (const p of PACK) list.push([p.key, p.name, PACK_GROUPS.indexOf(p.group), await page.evaluate(async (src: string) => { const i = new Image(), c = document.createElement('canvas'); i.src = src; await i.decode(); c.width = c.height = 176; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 176, 176); return c.toDataURL('image/webp', .82); }, `data:image/webp;base64,${readFileSync(`public/3d/${p.id}.webp`).toString('base64')}`)]);
  const parts: Record<string, string> = { THREE: `/* Three.js ${JSON.parse(read('node_modules/three/package.json')).version}, MIT License, https://threejs.org */\n${lib}window.THREE = THREE;`, CORE: plain(core), ICONS: files.map((f) => plain(read(`lib/three/pack-${f}.js`))).join('\n') + `const MODELS = { ${files.map((f) => `...${f}`).join(', ')} };`, GROUPS: JSON.stringify(PACK_GROUPS), LIST: `[\n${list.map((l) => JSON.stringify(l)).join(',\n')}\n]` };
  const html = read('lib/three/pack-page.html').replace(/\/\*(THREE|CORE|ICONS|LIST|GROUPS)\*\//g, (_, k: string) => parts[k]);
  mkdirSync('docs', { recursive: true }); writeFileSync('docs/studio-icon-pack.html', html); console.log(`docs/studio-icon-pack.html, ${Math.round(html.length / 1024)} KB`);
}
await b.close();
