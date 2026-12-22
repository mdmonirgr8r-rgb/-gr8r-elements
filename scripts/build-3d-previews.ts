/** Renders every catalogue model to WEBP in headless Chromium. Run after changing lib/three/build.ts. */
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { MODELS } from '../lib/content/models';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = await build({ stdin: { contents: `import {buildModel,makeScene,T} from './lib/three/build'; window.shot=(m)=>{const c=document.createElement('canvas');const s=makeScene(c);s.renderer.setSize(640,640,false);const g=buildModel(m.id,m.color,m.color2,m.material);s.scene.add(g);const b=new T.Box3().setFromObject(g),mid=b.getCenter(new T.Vector3()),r=b.getBoundingSphere(new T.Sphere()).radius;s.floor.position.y=b.min.y-.01;s.camera.position.set(mid.x+r*1.62,mid.y+r*1.22,mid.z+r*3.15);s.camera.lookAt(mid);s.renderer.render(s.scene,s.camera);const u=c.toDataURL('image/webp',.9);s.renderer.dispose();s.renderer.forceContextLoss();return u}`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, write: false, format: 'iife', alias: { '@gr8rstudio/core': './packages/core/src/index.ts' } });
mkdirSync('public/3d', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), only = process.argv.slice(2), queue = MODELS.filter((m) => !only.length || only.includes(m.id));
await Promise.all(Array.from({ length: 4 }, async () => {
  const p = await b.newPage(); p.on('pageerror', (e: Error) => { throw e; }); await p.setContent('<body></body>'); await p.addScriptTag({ content: out.outputFiles[0].text });
  for (let m = queue.shift(); m; m = queue.shift()) { const url: string = await p.evaluate((x: unknown) => (window as never as { shot(m: unknown): string }).shot(x), m); writeFileSync(`public/3d/${m.id}.webp`, Buffer.from(url.split(',')[1], 'base64')); }
}));
await b.close(); console.log(`Previews written to public/3d`);
