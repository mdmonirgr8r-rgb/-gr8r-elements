/** Builds the soft glass icon set: a WEBP preview of every icon for the site, and one HTML file that holds the whole set. Run after changing lib/three/glass-*. */
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { GLASS } from '../lib/content/glass-icons';
const { chromium } = createRequire(import.meta.url)('playwright'), read = (f: string) => readFileSync(f, 'utf8'), only = process.argv.slice(2);
// The file carries only the parts of Three.js that it uses. The code of the icons stays readable.
const core = read('lib/three/glass-core.js'), used = [...new Set([...core.matchAll(/\bT\.([A-Z]\w+)/g)].map((m) => m[1]))].sort();
const lib = (await build({ stdin: { contents: `export { ${used.join(', ')} } from 'three';`, resolveDir: process.cwd() }, bundle: true, minify: true, write: false, format: 'iife', globalName: 'THREE', legalComments: 'none' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const plain = (s: string) => s.replace(/^import \* as T from 'three';$/m, 'const T = window.THREE;').replace(/^import .*glass-core\.js';$/m, '').replace(/^export \{[^}]*\};$/m, '').replace(/^export (const|function)/gm, '$1');
const parts: Record<string, string> = { THREE: `/* Three.js ${JSON.parse(read('node_modules/three/package.json')).version}, MIT License, https://threejs.org */\n${lib}window.THREE = THREE;`, CORE: plain(core), ICONS: plain(read('lib/three/glass-icons.js')), LIST: JSON.stringify(GLASS.map((g) => [g.key, g.name])) };
const html = read('lib/three/glass-page.html').replace(/\/\*(THREE|CORE|ICONS|LIST)\*\//g, (_, k: string) => parts[k]);
mkdirSync('docs', { recursive: true }); writeFileSync('docs/soft-glass-icons.html', html); console.log(`docs/soft-glass-icons.html, ${Math.round(html.length / 1024)} KB`);
const js = (await build({ stdin: { contents: `import { openStudio } from './lib/three/glass-core.js'; import { BUILD } from './lib/three/glass-icons.js'; const s = openStudio(document.createElement('canvas')); window.shot = (k) => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.draw(BUILD[k], 1024, .9), 0, 0, 512, 512); return c.toDataURL('image/webp', .9); };`, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), queue = GLASS.filter((g) => !only.length || only.includes(g.key)); let size = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const p = await b.newPage(); p.on('pageerror', (e: Error) => { throw e; }); await p.setContent('<body></body>'); await p.addScriptTag({ content: js });
  for (let g = queue.shift(); g; g = queue.shift()) { const f = Buffer.from((await p.evaluate((k: string) => (window as never as { shot(k: string): string }).shot(k), g.key)).split(',')[1], 'base64'); size += f.length; writeFileSync(`public/3d/${g.id}.webp`, f); }
}));
await b.close(); console.log(`Previews written to public/3d, ${Math.round(size / 1024)} KB`);
