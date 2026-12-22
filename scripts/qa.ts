/** Starts the app with the review page switched on and opens it. Run: npm run qa */
import { spawn } from 'node:child_process';
const port = process.env.PORT ?? '3000', url = `http://localhost:${port}`;
const app = spawn('npx', ['next', 'dev', '-p', port], { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, GR8R_QA: '1' } });
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => app.kill(s)); app.on('exit', (c) => process.exit(c ?? 0));
for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 1000)); if (await fetch(`${url}/qa`).then((r) => r.ok, () => false)) { console.log(`\nIcon QA:     ${url}/qa\nIcon library: ${url}/icons\n`); if (!process.env.CI) { const c = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open'; spawn(c, [`${url}/qa`], { stdio: 'ignore', shell: process.platform === 'win32', detached: true }).on('error', () => {}).unref(); } break; } }
