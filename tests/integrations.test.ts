import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { build, transform } from 'esbuild';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { GLYPHS, buildLayers, renderIcon, STYLES } from '@gr8rstudio/core';
import { SNIPPETS, toReact } from '../lib/content/components';
import { SNIPS } from '../lib/content/snippets';
import { label, replaceWith } from '../plugins/figma/src/nodes';
const root = resolve(import.meta.dirname, '..'), run = (s: string) => execFileSync(process.execPath, [join(root, 'node_modules/tsx/dist/cli.mjs'), `scripts/${s}.ts`], { cwd: root }), pkg = (f: string) => import(pathToFileURL(join(root, 'packages/icons/dist', f)).href);
let tmp = ''; before(() => { for (const s of ['build-icons', 'build-framer', 'build-figma']) run(s); tmp = mkdtempSync(join(root, '.tmp-test-')); }); after(() => rmSync(tmp, { recursive: true, force: true }));
test('@gr8rstudio/icons: every icon renders on the server', async () => { const m = await pkg('index.js'), icons = Object.entries(m).filter(([k]) => !['createIcon', 'STYLES', 'MOTIONS'].includes(k)); assert.equal(icons.length, GLYPHS.length); for (const [n, C] of icons) assert.match(renderToString(h(C as never, { size: 24 })), /^<svg[^>]*width="24"[^>]*aria-hidden="true"/, n); });
test('@gr8rstudio/icons: props, labels, styles and isolated ids', async () => {
  const { Folder, Bell } = await pkg('index.js'); assert.match(renderToString(h(Folder, { title: 'A <b> & c' })), /role="img".*aria-label="A &lt;b&gt; &amp; c".*<title>A &#60;b&#62; &#38; c<\/title>/s);
  for (const variant of STYLES) assert.match(renderToString(h(Folder, { variant })), /<svg/); assert.match(renderToString(h(Folder, { color: '#ff0000' })), /#ff0000/i);
  const two = renderToString(h('div', null, h(Bell, { variant: 'glass', animate: true }), h(Bell, { variant: 'glass', animate: true }))), ids = [...two.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]); assert.ok(ids.length > 4); assert.equal(new Set(ids).size, ids.length); assert.match(two, /:hover/);
  for (const u of two.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(u[1]), u[1]);
});
test('@gr8rstudio/icons: bundles keep only what is imported', async () => { const one = await build({ stdin: { contents: `import { Folder } from '@gr8rstudio/icons'; console.log(Folder)`, resolveDir: root }, bundle: true, minify: true, write: false, format: 'esm', external: ['react'] }), s = one.outputFiles[0].text; assert.ok(s.includes('"folder"')); assert.ok(!s.includes('"rocket"')); /* The drawing engine, geometry included, comes along once however many icons are used. */ assert.ok(s.length < 158_000, `${s.length}`); });
test('@gr8rstudio/icons: dynamic loader renders and refuses unknown names', async () => { const { DynamicIcon, iconNames } = await pkg('dynamic.js'); assert.equal(iconNames.length, GLYPHS.length); assert.equal(renderToString(h(DynamicIcon, { name: 'constructor', fallback: 'none' })), 'none'); const { renderToReadableStream } = await import('react-dom/server.edge' as string), st = await renderToReadableStream(h(DynamicIcon, { name: 'folder', size: 20 })); await st.allReady; assert.match(await new Response(st).text(), /width="20"/); });
test('@gr8rstudio/icons: types accept documented use and reject mistakes', () => {
  writeFileSync(join(tmp, 'ok.tsx'), `import { Folder, Bell, type Gr8rIcon } from '@gr8rstudio/icons'; import { DynamicIcon } from '@gr8rstudio/icons/dynamic'; import Rocket from '@gr8rstudio/icons/icons/rocket';\nconst I: Gr8rIcon = Bell;\nexport const a = <><Folder size={24} variant="glass" animate="wiggle" trigger="hover" onClick={() => {}} /><I title="x" /><Rocket /><DynamicIcon name="folder" /></>;\n// @ts-expect-error unknown variant\nexport const b = <Folder variant="neon" />;\n// @ts-expect-error unknown icon\nexport const c = <DynamicIcon name="nope" />;\n`);
  writeFileSync(join(tmp, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, jsx: 'react-jsx', module: 'esnext', moduleResolution: 'bundler', target: 'es2022', lib: ['dom', 'es2022'], types: ['react'] }, files: ['ok.tsx'] }));
  try { execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', tmp], { cwd: root }); } catch (e) { assert.fail(String((e as { stdout: Buffer }).stdout)); }
});
test('Framer component: compiles, registers controls and renders', async () => {
  const file = join(tmp, 'framer.mjs'), src = readFileSync(join(root, 'integrations/framer/Gr8rIcon.tsx'), 'utf8');
  await build({ stdin: { contents: src, resolveDir: root, loader: 'tsx' }, bundle: true, format: 'esm', outfile: file, external: ['react'], logLevel: 'silent', plugins: [{ name: 'framer', setup(b) { b.onResolve({ filter: /^framer$/ }, () => ({ path: 'framer', namespace: 'f' })); b.onLoad({ filter: /.*/, namespace: 'f' }, () => ({ contents: `export const ControlType = new Proxy({}, { get: (_, k) => k }); export const RenderTarget = { current: () => globalThis.__rt ?? 'PREVIEW', canvas: 'CANVAS', thumbnail: 'THUMBNAIL' }; export const addPropertyControls = (c, p) => { c.controls = p; };` })); } }] });
  const C = (await import(pathToFileURL(file).href)).default; for (const k of ['icon', 'variant', 'color', 'size', 'stroke', 'animation', 'responsive', 'label', 'sound']) assert.ok(C.controls[k], k);
  assert.equal(C.defaultProps.sound, ''); const r = (p: object) => renderToString(h(C, { ...C.defaultProps, ...p })); for (const variant of STYLES) assert.match(r({ variant, color: 'rgb(255, 0, 0)' }), /<svg/);
  assert.match(r({ color: 'var(--token-x, rgb(255, 0, 0))' }), /#ff0000/); assert.match(r({ responsive: true }), /width:100%/); assert.match(r({ label: 'Go' }), /aria-label="Go"/); assert.match(r({}), /@keyframes/);
  (globalThis as { __rt?: string }).__rt = 'CANVAS'; assert.doesNotMatch(r({}), /@keyframes/); delete (globalThis as { __rt?: string }).__rt;
});
type N = { type: string; name: string; children?: N[]; parent?: N; [k: string]: unknown };
const fake = (names: string[]) => { let id = 0; const mk = (type: string, name: string, children?: N[]): N => { const n: N = { type, name, constraints: {}, x: 0, y: 0, width: 24, height: 24, locked: false, ...(children ? { children } : {}) }; children?.forEach((c) => { c.parent = n; }); id++; return n; }; const wire = (n: N) => { n.insertChild = (i: number, c: N) => { n.children!.splice(i, 0, c); c.parent = n; }; n.rescale = (k: number) => { n.width = (n.width as number) * k; n.height = (n.height as number) * k; }; n.remove = () => { n.parent!.children!.splice(n.parent!.children!.indexOf(n), 1); }; return n; }; return { wire, mk, api: { createNodeFromSvg: () => wire(mk('FRAME', 'svg', names.map((x) => mk('GROUP', x, [mk('VECTOR', 'Vector')])))), createComponentFromNode: (n: N) => Object.assign(n, { type: 'COMPONENT' }) } }; };
test('Figma plugin logic: names, merged layer report and replace in place', () => {
  const g = GLYPHS.find((x) => x.id === 'folder')!, layers = buildLayers(g, { style: 'layered' }).layers.map((l) => l.name), it = { id: g.id, name: g.name, style: 'Layered', tags: g.tags, uid: 'lm-folder', layers, svg: renderIcon(g, { style: 'layered' }) }, f = fake(layers.map((l) => `lm-folder-${l}`)), node = f.api.createNodeFromSvg();
  const rep = label(node as never, it); assert.equal(rep.found, layers.length); assert.equal(rep.vectors, layers.length); assert.equal(node.children![0].name, layers[0].replace(/-/g, ' ')); node.children!.pop(); node.children!.forEach((c, i) => { c.name = `lm-folder-${layers[i]}`; }); assert.equal(label(node as never, it).found, layers.length - 1);
  const a = f.wire(f.mk('RECTANGLE', 'a')), b = Object.assign(f.wire(f.mk('RECTANGLE', 'b')), { x: 100, y: 40, width: 48, height: 60 }), c = f.wire(f.mk('RECTANGLE', 'c')), p = f.wire(f.mk('FRAME', 'p', [a, b, c]));
  const r = replaceWith(f.api as never, b as never, it, false)!; assert.deepEqual(p.children!.map((x) => x.name), ['a', 'Folder / Layered', 'c']); assert.equal(r.node.width, 48); assert.equal(r.node.y, 46);
  const inst = f.wire(f.mk('INSTANCE', 'i', [f.wire(f.mk('VECTOR', 'v'))])); assert.equal(replaceWith(f.api as never, inst.children![0] as never, it, false), null);
});
test('Figma plugin build matches its manifest', () => { const m = JSON.parse(readFileSync(join(root, 'plugins/figma/manifest.json'), 'utf8')), code = readFileSync(join(root, 'plugins/figma', m.main), 'utf8'), ui = readFileSync(join(root, 'plugins/figma', m.ui), 'utf8'); assert.deepEqual(m.networkAccess.allowedDomains, ['none']); assert.ok(!/\bfetch\(|https?:\/\/(?!www\.w3\.org)/.test(code + ui)); assert.ok(!/\?\?|\?\.[a-z]/i.test(code), 'controller must stay within the plugin sandbox syntax'); });
test('content: component snippets and docs compile as React', async () => { for (const s of SNIPPETS) await transform(toReact(s), { loader: 'tsx' }); for (const s of SNIPS) await transform(`function X() { const y = <>${s.code.replace(/^import.*$/gm, '').replace(/^\/\/.*$/gm, '')}</> }`, { loader: 'tsx' }); });
