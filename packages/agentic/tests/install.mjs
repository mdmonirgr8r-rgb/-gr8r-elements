/* Puts every component into a new project with the real shadcn command, then compiles all examples there and builds it.
   Needs the site at BASE_URL. The project stays in a temporary folder until the test ends. */
import { execFile, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from './e2e/kit.mjs';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000', r = JSON.parse(readFileSync('generated/registry.json', 'utf8')), dir = mkdtempSync(join(tmpdir(), 'gr8r-install-')), read = (f) => JSON.parse(readFileSync(f, 'utf8')), v = [read('../../package.json'), read('package.json')].reduce((a, p) => ({ ...a, ...p.dependencies, ...p.devDependencies }), {}), put = (f, t) => writeFileSync(join(dir, f), t);
const run = async (cmd, ...a) => { const p = promisify(execFile)(cmd, a, { cwd: dir, maxBuffer: 1e8, timeout: 240_000 }); p.child.stdin?.end(); try { return (await p).stdout; } catch (e) { throw new Error(`${cmd} ${a.slice(0, 3).join(' ')}\n${(e.stdout + e.stderr).slice(-3000)}`); } };
const ok = (c, m) => { if (!c) throw new Error(m); console.log(`ok  ${m}`); }; let server;
try {
  mkdirSync(join(dir, 'app'));
  put('package.json', JSON.stringify({ name: 'fresh', private: true, type: 'module', dependencies: Object.fromEntries(['next', 'react', 'react-dom', 'tailwindcss', '@tailwindcss/postcss'].map((n) => [n, v[n]])), devDependencies: Object.fromEntries(['typescript', '@types/node', '@types/react', '@types/react-dom'].map((n) => [n, v[n]])) }));
  put('postcss.config.mjs', "export default { plugins: { '@tailwindcss/postcss': {} } };"); put('next.config.mjs', 'export default {};'); put('app/globals.css', "@import 'tailwindcss';\n");
  put('app/layout.tsx', "import './globals.css';\nexport default function L({ children }: { children: React.ReactNode }) { return <html lang=\"en\"><body>{children}</body></html>; }\n");
  put('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, skipLibCheck: true, esModuleInterop: true, jsx: 'react-jsx', paths: { '@/*': ['./*'] } }, include: ['**/*.ts', '**/*.tsx'], exclude: ['node_modules'] }));
  await run('npm', 'install', '--no-audit', '--no-fund'); await run('npx', '-y', 'shadcn@latest', 'init', '-y', '-d'); const before = readFileSync(join(dir, 'app/globals.css'), 'utf8');
  await run('npx', '-y', 'shadcn@latest', 'add', '-y', '-o', ...r.items.map((i) => `${BASE}/r/${i.id}.json`));
  const strip = (s) => s.replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/, '').trim(), need = new Set(); const pull = (n) => { if (need.has(n)) return; need.add(n); r.units.find((u) => u.name === n).uses.forEach(pull); }; r.items.forEach((i) => pull(i.source));
  const changed = r.units.filter((u) => need.has(u.name) && strip(readFileSync(join(dir, u.path), 'utf8')) !== strip(r.files[u.path])).map((u) => u.path); ok(!changed.length, `${need.size} files arrive exactly as written ${changed.join(', ')}`);
  const css = readFileSync(join(dir, 'app/globals.css'), 'utf8'); ok(before.split('\n').every((l) => css.includes(l.trim())), 'the CSS that was there is untouched');
  mkdirSync(join(dir, 'ex')); const im = [], out = []; for (const i of r.items) Object.values(i.code).forEach((c, k) => { put(`ex/${i.id}.${k}.tsx`, c.replace(/(['"])\/library\//g, `$1${BASE}/library/`)); if (!k && i.id !== 'error-boundary') { im.push(`import C${im.length} from '@/ex/${i.id}.0';`); out.push(`<section id="${i.id}"><C${out.length} /></section>`); } });
  put('app/page.tsx', `'use client';\n${im.join('\n')}\nexport default function P() { return <main className="grid gap-6 bg-g-bg p-6 text-g-ink">${out.join('\n')}</main>; }\n`);
  await run('npx', 'next', 'build'); ok(true, `${r.items.length} components and all their examples compile and build in a new project`);
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3299'], { cwd: dir, stdio: 'ignore' }); for (let i = 0; i < 60 && !(await fetch('http://localhost:3299').catch(() => null)); i++) await new Promise((f) => setTimeout(f, 250));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 900 } }), errors = []; p.on('pageerror', (e) => errors.push(e.message.slice(0, 200))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200))); await p.goto('http://localhost:3299'); await p.waitForTimeout(1500);
  const look = () => p.evaluate(() => { const g = (s) => getComputedStyle(document.querySelector(s)); return [g('#button button').backgroundColor, g('#button button').height, g('#button button').borderRadius, g('main').backgroundColor, g('#agent-badge span').backgroundColor].join(' '); }), light = await look(); await p.evaluate(() => document.documentElement.classList.add('dark')); await p.waitForTimeout(300); const dark = await look();
  ok(!errors.length, `no error in the browser ${errors.join('\n')}`); ok(light !== dark && !/rgba\(0, 0, 0, 0\)/.test(light + dark) && light.includes('36px 10px'), `the theme works: ${light} and dark: ${dark}`);
  await p.locator('#dialog button').click(); ok(await p.getByRole('dialog').isVisible(), 'a dialog opens'); ok((await p.locator('button button').count()) === 0, 'no button inside a button'); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); await b.close();
} catch (e) { console.error(String(e.message)); process.exitCode = 1; } finally { server?.kill(); if (process.env.KEEP) cpSync(dir, process.env.KEEP, { recursive: true }); rmSync(dir, { recursive: true, force: true }); }
